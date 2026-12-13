export function parseDecimalInput(raw: string): number {
  const val = Number(raw.trim().replace(',', '.'));
  return Number.isNaN(val) ? 0 : val;
}