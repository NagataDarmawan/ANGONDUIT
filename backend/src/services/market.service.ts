import { prisma } from "../config/prisma.js";
import {
	fetchAllIdxStockDirectory,
	fetchAllIndodaxCryptoSummaries,
	fetchAllUsStockDirectory,
	fetchMarketOhlcvChart,
	type MarketDirectoryItem,
} from "../providers/market-chart.provider.js";
import { resolveMarketSource } from "../providers/market-price.provider.js";
import type { MarketChartResponse } from "../types/market.type.js";
import type { MarketChartQueryInput } from "../validators/market.validator.js";

export async function getMarketChartData(
	query: MarketChartQueryInput,
): Promise<MarketChartResponse> {
	const chart = await fetchMarketOhlcvChart({
		ticker: query.ticker,
		market: query.market,
		range: query.range,
		interval: query.interval,
	});

	if (!chart) {
		const err = new Error(
			`Data chart untuk ticker "${query.ticker.toUpperCase()}" tidak ditemukan atau sumber pasar sedang tidak merespons.`,
		) as Error & { statusCode?: number };
		err.statusCode = 404;
		throw err;
	}

	return chart;
}

export async function getFullMarketDirectory(
	userId?: string,
): Promise<MarketDirectoryItem[]> {
	const [idxItems, usItems, cryptoItems, userAssets] = await Promise.all([
		fetchAllIdxStockDirectory(),
		fetchAllUsStockDirectory(),
		fetchAllIndodaxCryptoSummaries(),
		userId
			? prisma.asset.findMany({
					where: { userId },
					include: { category: { select: { name: true } } },
				})
			: Promise.resolve([]),
	]);

	const seen = new Set<string>();
	const merged: MarketDirectoryItem[] = [];

	for (const item of [...idxItems, ...usItems, ...cryptoItems]) {
		const key = `${item.market}:${item.ticker.toUpperCase()}`;
		if (seen.has(key)) continue;
		seen.add(key);
		merged.push(item);
	}

	// Pastikan emiten baru (seperti saham IPO baru) yang ada di aset user selalu masuk direktori pasar
	for (const asset of userAssets) {
		const market = resolveMarketSource(asset.category.name);
		if (!market) continue;

		const cleanTicker = asset.ticker.trim().toUpperCase();
		const key = `${market}:${cleanTicker}`;
		if (!cleanTicker || seen.has(key)) continue;

		seen.add(key);
		merged.unshift({
			ticker: cleanTicker,
			name: asset.name,
			market,
			currency: market === "US" ? "USD" : "IDR",
			lastPrice:
				Number(asset.currentPrice) > 0 ? Number(asset.currentPrice) : undefined,
		});
	}

	return merged;
}
