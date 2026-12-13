type TickerDirection = "up" | "down" | "neutral";

export interface TickerItem {
	symbol: string;
	price: string;
	change: string;
	percent: string;
	direction: TickerDirection;
}

export type SessionKey =
	| "pre-opening"
	| "sesi-1"
	| "break"
	| "sesi-2"
	| "pre-closing"
	| "post-closing"
	| "pre-market";

type OrderStatus = "Open" | "Sending" | "Pending";

export interface TradingScheduleRow {
	key: SessionKey;
	session: string;
	subtitle?: string;
	timeRange: string;
	orderStatus: OrderStatus;
	isLiveMarket?: boolean;
}

export interface TradingScheduleState {
	rows: TradingScheduleRow[];
	activeKey: SessionKey;
	activeLabel: string;
	isLiveMarket: boolean;
}

export interface WibClockParts {
	dateTime: string;
	zone: string;
}

export const FALLBACK_TICKERS: TickerItem[] = [
	{
		symbol: "IHSG",
		price: "Memuat...",
		change: "0,00",
		percent: "(0,00%)",
		direction: "neutral",
	},
	{
		symbol: "USD/IDR",
		price: "Memuat...",
		change: "0,00",
		percent: "(0,00%)",
		direction: "neutral",
	},
	{
		symbol: "BBCA",
		price: "Memuat...",
		change: "0",
		percent: "(0,00%)",
		direction: "neutral",
	},
	{
		symbol: "BBRI",
		price: "Memuat...",
		change: "0",
		percent: "(0,00%)",
		direction: "neutral",
	},
	{
		symbol: "BTC/IDR",
		price: "Memuat...",
		change: "0",
		percent: "(0,00%)",
		direction: "neutral",
	},
];

export type MarketInstrumentType = "IDX" | "US" | "CRYPTO";

export type MarketChartRange =
	| "1d"
	| "5d"
	| "1mo"
	| "3mo"
	| "6mo"
	| "1y"
	| "2y"
	| "5y"
	| "max";

export type MarketChartInterval =
	| "5m"
	| "15m"
	| "30m"
	| "1h"
	| "1d"
	| "1wk"
	| "1mo";

export interface OhlcvBar {
	time: number;
	open: number;
	high: number;
	low: number;
	close: number;
	volume: number;
}

export interface MarketChartData {
	ticker: string;
	symbol: string;
	market: MarketInstrumentType;
	currency: string;
	regularMarketPrice: number;
	previousClose: number;
	change: number;
	changePct: number;
	range: MarketChartRange;
	interval: MarketChartInterval;
	bars: OhlcvBar[];
}

export interface MarketWatchlistItem {
	ticker: string;
	name: string;
	market: MarketInstrumentType;
	currency: "IDR" | "USD";
	lastPrice?: number;
	changePct?: number;
	isHeld?: boolean;
}
