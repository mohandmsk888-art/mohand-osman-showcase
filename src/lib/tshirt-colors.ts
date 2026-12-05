export const TSHIRT_COLORS = [
  { id: "black", label: "أسود", labelEn: "Black", hex: "#171717" },
  { id: "white", label: "أبيض", labelEn: "White", hex: "#ffffff" },
  { id: "yellow", label: "أصفر", labelEn: "Yellow", hex: "#f5d547" },
  { id: "navy", label: "كحلي", labelEn: "Navy", hex: "#1d3152" },
  { id: "red", label: "أحمر", labelEn: "Red", hex: "#c62828" },
  { id: "royal-blue", label: "أزرق ملكي", labelEn: "Royal Blue", hex: "#2455a4" },
  { id: "gray", label: "رمادي", labelEn: "Gray", hex: "#929292" },
  { id: "green", label: "أخضر", labelEn: "Green", hex: "#287447" },
  { id: "pink", label: "وردي", labelEn: "Pink", hex: "#e8a5bd" },
  { id: "light-blue", label: "أزرق فاتح", labelEn: "Light Blue", hex: "#8ec8e8" },
] as const;

export type TshirtColorId = (typeof TSHIRT_COLORS)[number]["id"];

const allowed = new Set<string>(TSHIRT_COLORS.map((color) => color.id));

export function normalizeTshirtColors(values: unknown): TshirtColorId[] {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.filter((value): value is TshirtColorId => typeof value === "string" && allowed.has(value)))];
}

export function getTshirtColor(id: string) {
  return TSHIRT_COLORS.find((color) => color.id === id);
}
