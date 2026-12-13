import { apiClient } from "@/services/api-client";
import type {
	MarketChartData,
	MarketChartInterval,
	MarketChartRange,
	MarketInstrumentType,
	MarketWatchlistItem,
	TickerItem,
} from "@/types/market.type";

interface MarketTickerResponse {
	updatedAt?: string;
	items?: TickerItem[];
}

export async function fetchMarketTickers(): Promise<TickerItem[]> {
	const res = await fetch("/api/market-ticker");
	if (!res.ok) {
		throw new Error("Gagal memuat data live market");
	}
	const data: MarketTickerResponse = await res.json();
	return Array.isArray(data?.items) ? data.items : [];
}

export async function getMarketChartFromApi(params: {
	ticker: string;
	market: MarketInstrumentType;
	range: MarketChartRange;
	interval: MarketChartInterval;
}): Promise<MarketChartData> {
	const searchParams = new URLSearchParams({
		ticker: params.ticker.trim().toUpperCase(),
		market: params.market,
		range: params.range,
		interval: params.interval,
	});

	const res = await apiClient<MarketChartData>(
		`/market/chart?${searchParams.toString()}`,
	);
	return res.data;
}

export async function getMarketDirectoryFromApi(): Promise<
	MarketWatchlistItem[]
> {
	const res = await apiClient<MarketWatchlistItem[]>("/market/directory");
	return Array.isArray(res.data) ? res.data : [];
}
