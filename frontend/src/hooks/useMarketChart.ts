"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type {
	MarketChartData,
	MarketChartInterval,
	MarketChartRange,
	MarketInstrumentType,
	MarketWatchlistItem,
} from "@/types/market.type";
import {
	getMarketChartFromApi,
	getMarketDirectoryFromApi,
} from "@/services/market.service";
import { getAssetsFromDb } from "@/services/asset.service";

export interface TimeframePreset {
	id: string;
	label: string;
	range: MarketChartRange;
	interval: MarketChartInterval;
	velaTimeframe: string;
}

export const MARKET_TIMEFRAME_PRESETS: TimeframePreset[] = [
	{
		id: "15m",
		label: "15M",
		range: "5d",
		interval: "15m",
		velaTimeframe: "15m",
	},
	{ id: "1h", label: "1H", range: "1mo", interval: "1h", velaTimeframe: "1h" },
	{ id: "1d", label: "1D", range: "6mo", interval: "1d", velaTimeframe: "1d" },
	{
		id: "1d-1y",
		label: "1Y",
		range: "1y",
		interval: "1d",
		velaTimeframe: "1d",
	},
	{ id: "1wk", label: "1W", range: "5y", interval: "1wk", velaTimeframe: "1w" },
];

function inferMarketFromAsset(
	categoryName: string,
	ticker: string,
	currency: string,
): MarketInstrumentType | null {
	const normCategory = categoryName.trim().toLowerCase();
	const normTicker = ticker.trim().toUpperCase();

	if (
		normCategory.includes("reksa dana") ||
		normCategory.includes("reksadana") ||
		normCategory.includes("rdpu") ||
		normCategory.includes("obligasi") ||
		normTicker === "RDPU"
	) {
		return null;
	}

	if (normCategory.includes("kripto") || normCategory.includes("crypto")) {
		return "CRYPTO";
	}
	if (normCategory.includes("saham us") || normCategory.includes("us stock")) {
		return "US";
	}
	if (
		normCategory.includes("saham indonesia") ||
		normCategory.includes("idx")
	) {
		return "IDX";
	}

	return currency.toUpperCase() === "USD" ? "US" : "IDX";
}

export function useMarketChart(initialSymbol?: {
	ticker?: string;
	market?: MarketInstrumentType;
}) {
	const [ticker, setTicker] = useState(
		() => initialSymbol?.ticker?.trim().toUpperCase() || "BBCA",
	);
	const [market, setMarket] = useState<MarketInstrumentType>(
		() => initialSymbol?.market || "IDX",
	);
	const [presetId, setPresetId] = useState<string>("1d");
	const [chartData, setChartData] = useState<MarketChartData | null>(null);
	const [userAssetsList, setUserAssetsList] = useState<MarketWatchlistItem[]>(
		[],
	);
	const [directoryList, setDirectoryList] = useState<MarketWatchlistItem[]>([]);
	const [liveQuotes, setLiveQuotes] = useState<
		Record<string, { price: number; changePct: number }>
	>({});
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const activePreset = useMemo(
		() =>
			MARKET_TIMEFRAME_PRESETS.find((p) => p.id === presetId) ??
			MARKET_TIMEFRAME_PRESETS[2]!,
		[presetId],
	);

	useEffect(() => {
		let active = true;

		async function loadMarketUniverse() {
			const [assetsResult, directoryResult] = await Promise.allSettled([
				getAssetsFromDb(),
				getMarketDirectoryFromApi(),
			]);

			if (!active) return;

			const directoryMap = new Map<string, MarketWatchlistItem>();
			if (directoryResult.status === "fulfilled") {
				setDirectoryList(directoryResult.value);
				for (const item of directoryResult.value) {
					directoryMap.set(`${item.market}:${item.ticker.toUpperCase()}`, item);
				}
			}

			if (assetsResult.status === "fulfilled") {
				const map = new Map<string, MarketWatchlistItem>();

				for (const asset of assetsResult.value) {
					if (asset.totalUnits <= 0) continue;

					const cleanTicker = asset.ticker.trim().toUpperCase();
					if (!cleanTicker) continue;

					const inferred = inferMarketFromAsset(
						asset.categoryName,
						cleanTicker,
						asset.currency,
					);
					if (!inferred) continue;

					const key = `${inferred}:${cleanTicker}`;
					const existing = map.get(key);
					const dirInfo = directoryMap.get(key);

					map.set(key, {
						ticker: cleanTicker,
						name: dirInfo?.name || asset.name,
						market: inferred,
						currency: inferred === "CRYPTO" ? "IDR" : asset.currency,
						lastPrice:
							dirInfo?.lastPrice ??
							(asset.currentPrice > 0
								? asset.currentPrice
								: existing?.lastPrice),
						changePct: dirInfo?.changePct ?? existing?.changePct,
						isHeld: true,
					});
				}

				setUserAssetsList(Array.from(map.values()));
			}
		}

		void loadMarketUniverse();
		return () => {
			active = false;
		};
	}, []);

	const watchlist = useMemo(() => {
		const merged: MarketWatchlistItem[] = [];
		const seen = new Set<string>();

		const appendItems = (source: MarketWatchlistItem[]) => {
			for (const item of source) {
				const key = `${item.market}:${item.ticker}`;
				if (seen.has(key)) continue;
				seen.add(key);

				const quote = liveQuotes[key];
				merged.push({
					...item,
					lastPrice: quote?.price ?? item.lastPrice,
					changePct: quote?.changePct ?? item.changePct,
				});
			}
		};

		appendItems(userAssetsList);
		appendItems(directoryList);

		return merged;
	}, [userAssetsList, directoryList, liveQuotes]);

	const fetchChart = useCallback(async () => {
		setIsLoading(true);
		setErrorMessage(null);
		try {
			const data = await getMarketChartFromApi({
				ticker,
				market,
				range: activePreset.range,
				interval: activePreset.interval,
			});
			setChartData(data);
			setLiveQuotes((prev) => ({
				...prev,
				[`${market}:${data.ticker}`]: {
					price: data.regularMarketPrice,
					changePct: data.changePct,
				},
			}));
		} catch (err) {
			setErrorMessage(
				err instanceof Error ? err.message : "Gagal memuat data market",
			);
		} finally {
			setIsLoading(false);
		}
	}, [ticker, market, activePreset]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void fetchChart();
	}, [fetchChart]);

	const selectSymbol = (
		nextTicker: string,
		nextMarket: MarketInstrumentType,
	) => {
		const clean = nextTicker.trim().toUpperCase();
		if (!clean) return;
		setTicker(clean);
		setMarket(nextMarket);
	};

	return {
		ticker,
		market,
		presetId,
		setPresetId,
		activePreset,
		chartData,
		watchlist,
		isLoading,
		errorMessage,
		selectSymbol,
		refreshChart: fetchChart,
	};
}
