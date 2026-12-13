import { NextResponse } from "next/server";

export interface MarketTickerItem {
	symbol: string;
	price: string;
	change: string;
	percent: string;
	direction: "up" | "down" | "neutral";
}

const YAHOO_SYMBOLS = [
	{ query: "^JKSE", label: "IHSG", decimals: 2 },
	{ query: "IDR=X", label: "USD/IDR", decimals: 2 },
	{ query: "GC=F", label: "GOLD (USD)", decimals: 2 },
	{ query: "BBCA.JK", label: "BBCA", decimals: 0 },
	{ query: "BBRI.JK", label: "BBRI", decimals: 0 },
	{ query: "BMRI.JK", label: "BMRI", decimals: 0 },
	{ query: "TLKM.JK", label: "TLKM", decimals: 0 },
	{ query: "ANTM.JK", label: "ANTM", decimals: 0 },
];

function formatNumberID(value: number, decimals: number): string {
	return new Intl.NumberFormat("id-ID", {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	}).format(value);
}

async function fetchYahooTicker(
	query: string,
	label: string,
	decimals: number,
): Promise<MarketTickerItem | null> {
	try {
		const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
			query,
		)}?interval=1d&range=1d`;

		const res = await fetch(url, {
			headers: {
				"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
			},
			next: { revalidate: 30 },
		});

		if (!res.ok) return null;

		const json = await res.json();
		const meta = json?.chart?.result?.[0]?.meta;
		const price: number | undefined = meta?.regularMarketPrice;
		const prevClose: number | undefined =
			meta?.chartPreviousClose ?? meta?.previousClose;

		if (
			typeof price !== "number" ||
			typeof prevClose !== "number" ||
			prevClose === 0
		) {
			return null;
		}

		const diff = price - prevClose;
		const pct = (diff / prevClose) * 100;
		const absDiff = Math.abs(diff);

		const direction: "up" | "down" | "neutral" =
			diff > 0.0001 ? "up" : diff < -0.0001 ? "down" : "neutral";

		const sign = diff > 0 ? "+" : diff < 0 ? "-" : "";

		return {
			symbol: label,
			price: formatNumberID(price, decimals),
			change: formatNumberID(absDiff, decimals),
			percent: `(${sign}${Math.abs(pct).toFixed(2).replace(".", ",")}%)`,
			direction,
		};
	} catch {
		return null;
	}
}

async function fetchIndodaxCrypto(): Promise<MarketTickerItem[]> {
	try {
		const res = await fetch("https://indodax.com/api/ticker_all", {
			next: { revalidate: 30 },
		});

		if (!res.ok) return [];

		const json = await res.json();
		const tickers = json?.tickers;
		const prices24h = json?.prices_24h;

		if (!tickers || !prices24h) return [];

		const pairs = [
			{ key: "btc_idr", rawKey: "btcidr", label: "BTC/IDR" },
			{ key: "eth_idr", rawKey: "ethidr", label: "ETH/IDR" },
		];

		const results: MarketTickerItem[] = [];

		for (const pair of pairs) {
			const last = Number(tickers?.[pair.key]?.last);
			const prev = Number(prices24h?.[pair.rawKey]);

			if (!last || !prev) continue;

			const diff = last - prev;
			const pct = (diff / prev) * 100;
			const direction: "up" | "down" | "neutral" =
				diff > 0 ? "up" : diff < 0 ? "down" : "neutral";
			const sign = diff > 0 ? "+" : diff < 0 ? "-" : "";

			results.push({
				symbol: pair.label,
				price: formatNumberID(last, 0),
				change: formatNumberID(Math.abs(diff), 0),
				percent: `(${sign}${Math.abs(pct).toFixed(2).replace(".", ",")}%)`,
				direction,
			});
		}

		return results;
	} catch {
		return [];
	}
}

export async function GET() {
	const [yahooResults, cryptoResults] = await Promise.all([
		Promise.all(
			YAHOO_SYMBOLS.map((item) =>
				fetchYahooTicker(item.query, item.label, item.decimals),
			),
		),
		fetchIndodaxCrypto(),
	]);

	const validYahoo = yahooResults.filter(
		(item): item is MarketTickerItem => item !== null,
	);

	const combined = [...validYahoo, ...cryptoResults];

	return NextResponse.json({
		updatedAt: new Date().toISOString(),
		items: combined,
	});
}
