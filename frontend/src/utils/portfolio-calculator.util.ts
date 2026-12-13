import type {
	AssetCurrency,
	AssetItem,
	AssetWithValuation,
	PortfolioSummary,
} from "@/types/asset.type";

/**
 * Mengonversi nilai uang dari mata uang asal aset ke baseCurrency (IDR / USD).
 */
function convertCurrencyAmount(
	amount: number,
	fromCurrency: AssetCurrency,
	toCurrency: AssetCurrency,
	usdToIdrRate: number,
): number {
	if (fromCurrency === toCurrency) return amount;

	const safeRate = usdToIdrRate > 0 ? usdToIdrRate : 16250;

	if (fromCurrency === "USD" && toCurrency === "IDR") {
		return amount * safeRate;
	}

	// fromCurrency === 'IDR' && toCurrency === 'USD'
	return amount / safeRate;
}

/**
 * Menghitung valuasi nilai pasar, modal pokok (investedValueInBase),
 * dan unrealized P/L untuk setiap aset dalam mata uang acuan.
 */
export function calculatePortfolioAssets(
	assets: AssetItem[],
	baseCurrency: AssetCurrency = "IDR",
	usdToIdrRate = 16250,
): AssetWithValuation[] {
	return assets.map((asset) => {
		const marketValueNative = asset.totalUnits * asset.currentPrice;
		const investedNative = asset.totalCapital;
		const unrealizedPnlNative = marketValueNative - investedNative;

		const unrealizedPnlPct =
			investedNative > 0 ? (unrealizedPnlNative / investedNative) * 100 : 0;

		const investedValueInBase = convertCurrencyAmount(
			investedNative,
			asset.currency,
			baseCurrency,
			usdToIdrRate,
		);

		const marketValueInBase = convertCurrencyAmount(
			marketValueNative,
			asset.currency,
			baseCurrency,
			usdToIdrRate,
		);

		const unrealizedPnlInBase = marketValueInBase - investedValueInBase;

		return {
			...asset,
			investedValueInBase,
			marketValueInBase,
			unrealizedPnlInBase,
			unrealizedPnlPct,
		};
	});
}

/**
 * Menghitung ringkasan total portofolio dari daftar aset tervaluasi.
 */
export function summarizePortfolio(
	valuedAssets: AssetWithValuation[],
): PortfolioSummary {
	const totalMarketValue = valuedAssets.reduce(
		(sum, item) => sum + item.marketValueInBase,
		0,
	);
	const totalInvestedValue = valuedAssets.reduce(
		(sum, item) => sum + item.investedValueInBase,
		0,
	);
	const totalUnrealizedPnl = totalMarketValue - totalInvestedValue;
	const totalUnrealizedPnlPct =
		totalInvestedValue > 0
			? (totalUnrealizedPnl / totalInvestedValue) * 100
			: 0;

	return {
		totalMarketValue,
		totalInvestedValue,
		totalUnrealizedPnl,
		totalUnrealizedPnlPct,
		assetCount: valuedAssets.length,
	};
}
