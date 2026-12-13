import type { AssetCurrency, TransactionActionType } from "@/types/asset.type";

function parseDecimalInput(raw: string): number {
	const val = Number(raw.trim().replace(",", "."));
	return Number.isNaN(val) ? 0 : val;
}

export function calculateEstimatedTotal(
	type: TransactionActionType,
	unitsRaw: string,
	priceRaw: string,
	feeRaw: string,
): number {
	const u = parseDecimalInput(unitsRaw);
	const p = parseDecimalInput(priceRaw);
	const f = parseDecimalInput(feeRaw);

	if (type === "BELI") return u * p + f;
	if (type === "JUAL") return Math.max(0, u * p - f);
	if (type === "DIVIDEN") return Math.max(0, p - f);
	return u * p;
}

export function formatCurrencyValue(
	amount: number,
	currency: AssetCurrency,
): string {
	return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
		style: "currency",
		currency,
		maximumFractionDigits: currency === "IDR" ? 0 : 2,
	}).format(amount);
}
