import { TSHIRT_COLORS, normalizeTshirtColors, type TshirtColorId } from "@/lib/tshirt-colors";

export function TshirtColorOptionsField({ initialColors = [], locale = "ar" }: { initialColors?: string[]; locale?: "ar" | "en" }) {
  const en = locale === "en";
  const selected = new Set(normalizeTshirtColors(initialColors));
  return (
    <fieldset className="rounded-xl border border-[var(--line)] p-4">
      <legend className="px-1 text-sm font-bold">{en ? "Amazon-available shirt colors" : "ألوان التيشيرت المتاحة على أمازون"}</legend>
      <p className="mb-3 text-xs font-normal leading-6 text-[var(--muted)]">
        {en ? "Select only the exact colors shown as available on this Amazon product page. Visitors will see only these colors." : "حدد فقط الألوان الظاهرة كمتاحة فعلياً في صفحة هذا المنتج على أمازون. لن تظهر للزوار أي ألوان أخرى."}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {TSHIRT_COLORS.map((color) => (
          <label key={color.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--line)] p-2 text-xs">
            <input type="checkbox" name="shirt_colors" value={color.id} defaultChecked={selected.has(color.id as TshirtColorId)} />
            <span className="h-5 w-5 rounded-full border border-black/15" style={{ backgroundColor: color.hex }} />
            <span>{en ? color.labelEn : color.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
