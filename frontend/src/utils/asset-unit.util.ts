export function isIdxStockAsset(
	categoryName?: string | null,
	currency?: string | null,
): boolean {
	if (!categoryName) return false;
	const normalized = categoryName.trim().toLowerCase();
	return (
		normalized === "saham indonesia" ||
		(normalized.includes("saham") && currency === "IDR")
	);
}

export function toDisplayQuantity(rawUnits: number, isLot: boolean): number {
	return isLot ? rawUnits / 100 : rawUnits;
}

export function toRawUnits(displayQty: number, isLot: boolean): number {
	return isLot ? Math.round(displayQty * 100) : displayQty;
}

export function formatAssetQuantity(
	rawUnits: number,
	options: { isLot: boolean; isHidden?: boolean },
): string {
	if (options.isHidden) return "••••";
	const qty = toDisplayQuantity(rawUnits, options.isLot);
	const formatted = new Intl.NumberFormat("id-ID", {
		maximumFractionDigits: 4,
	}).format(qty);

	return options.isLot ? `${formatted} lot` : formatted;
}
