export function formatCurrency(
	amount: number,
	currency: "IDR" | "USD" = "IDR",
	options?: { isHidden?: boolean; signed?: boolean; autoDecimals?: boolean },
): string {
	if (options?.isHidden) return "••••••";

	const hasSmallDecimals =
		options?.autoDecimals &&
		currency === "IDR" &&
		Math.abs(amount) > 0 &&
		Math.abs(amount) < 100;

	const formatted = new Intl.NumberFormat(
		currency === "IDR" ? "id-ID" : "en-US",
		{
			style: "currency",
			currency,
			minimumFractionDigits: hasSmallDecimals ? 2 : 0,
			maximumFractionDigits:
				currency === "USD"
					? options?.autoDecimals
						? 4
						: 2
					: hasSmallDecimals
						? 4
						: 0,
		},
	).format(amount);

	return options?.signed && amount > 0 ? `+${formatted}` : formatted;
}
