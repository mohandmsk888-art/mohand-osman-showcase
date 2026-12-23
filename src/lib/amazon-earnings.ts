import { createHash } from "node:crypto";
import { Pool } from "pg";

export type EarningsSource = "kdp" | "associates_books" | "associates_products";
export type EarningsImport = {
  id: string; source: EarningsSource; currency: string; earned: string; paid: string;
  pending: string; report_label: string; file_name: string; imported_at: string | Date;
};
let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}
function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let field = ""; let quoted = false;
  for (let i=0;i<text.length;i++) {
    const ch=text[i];
    if (quoted) {
      if (ch === '"' && text[i+1] === '"') { field+='"'; i++; }
      else if (ch === '"') quoted=false;
      else field+=ch;
    } else if (ch === '"' && field.length===0) quoted=true;
    else if (ch === ",") { row.push(field.trim()); field=""; }
    else if (ch === "\n") { row.push(field.trim()); if(row.some(v=>v!=="")) rows.push(row); row=[]; field=""; }
    else if (ch !== "\r") field+=ch;
  }
  row.push(field.trim()); if(row.some(v=>v!=="")) rows.push(row);
  return rows;
}
function normalizeHeader(value: string) { return value.toLowerCase().replace(/[\uFEFF]/g,"").replace(/[^a-z0-9]+/g," ").trim(); }
function amount(value: string | undefined): number {
  if (!value) return 0;
  const cleaned=value.replace(/[,$£€¥₹\s]/g,"").replace(/^\((.*)\)$/,"-$1");
  const parsed=Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}
export function parseAmazonEarningsCsv(csv: string, fallbackCurrency: string) {
  if (csv.length>5_000_000) throw new Error("FILE_TOO_LARGE");
  const rows=parseCsv(csv.replace(/^\uFEFF/,""));
  if(rows.length<2) throw new Error("EMPTY_REPORT");
  const headers=rows[0].map(normalizeHeader);
  const find=(names:string[])=>headers.findIndex(h=>names.includes(h));
  const currencyIndex=find(["currency","currency code","royalty currency","earnings currency"]);
  const earnedIndex=find(["royalty","royalties","royalty amount","total royalties","earnings","total earnings","commission","commissions","advertising fees","fees","amount earned","earned"]);
  const paidIndex=find(["paid","payment","payments","paid amount","payment amount"]);
  const pendingIndex=find(["pending","unpaid","pending amount","unpaid amount"]);
  const dateIndex=find(["date","month","royalty month","report date","period"]);
  if(earnedIndex<0) throw new Error("EARNINGS_COLUMN_NOT_FOUND");
  const currencies=new Set<string>(); let earned=0,paid=0,pending=0; const dates:string[]=[];
  for(const values of rows.slice(1)){
    const currency=(currencyIndex>=0?values[currencyIndex]:fallbackCurrency).trim().toUpperCase();
    if(currency) currencies.add(currency);
    earned+=amount(values[earnedIndex]); if(paidIndex>=0) paid+=amount(values[paidIndex]); if(pendingIndex>=0) pending+=amount(values[pendingIndex]);
    if(dateIndex>=0 && values[dateIndex]) dates.push(values[dateIndex]);
  }
  if(currencies.size>1) throw new Error("MIXED_CURRENCIES");
  const currency=[...currencies][0]||fallbackCurrency.toUpperCase();
  if(!/^[A-Z]{3}$/.test(currency)) throw new Error("INVALID_CURRENCY");
  return {earned:Number(earned.toFixed(2)),paid:Number(paid.toFixed(2)),pending:Number(pending.toFixed(2)),currency,
    reportLabel:dates.length ? [...new Set(dates)].slice(0,3).join(", ") : "CSV report",
    contentHash:createHash("sha256").update(csv).digest("hex")};
}
export async function saveEarningsImport(input:{source:EarningsSource;currency:string;earned:number;paid:number;pending:number;reportLabel:string;fileName:string;contentHash:string}) {
  const db=getPool(); if(!db) throw new Error("DATABASE_URL is not configured");
  const result=await db.query(
    `INSERT INTO public.amazon_earnings_imports (source,currency,earned,paid,pending,report_label,file_name,content_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (source,content_hash) DO NOTHING RETURNING id`,
    [input.source,input.currency,input.earned,input.paid,input.pending,input.reportLabel,input.fileName.slice(0,180),input.contentHash]);
  return Boolean(result.rowCount);
}
export async function listEarningsImports():Promise<EarningsImport[]> {
  const db=getPool(); if(!db) return [];
  const result=await db.query(`SELECT id,source,currency,earned::text,paid::text,pending::text,report_label,file_name,imported_at
    FROM public.amazon_earnings_imports ORDER BY imported_at DESC LIMIT 100`);
  return result.rows as EarningsImport[];
}
