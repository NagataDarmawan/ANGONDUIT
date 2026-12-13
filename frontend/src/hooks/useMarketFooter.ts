"use client";

import { useState, useEffect } from "react";
import { FALLBACK_TICKERS, type TickerItem } from "@/types/market.type";
import { fetchMarketTickers } from "@/services/market.service";
import {
	getTradingSchedule,
	getWibClockParts,
	getWibDate,
} from "@/utils/market-schedule.util";

export function useMarketFooter(pollingIntervalMs = 30000) {
	const [now, setNow] = useState<Date | null>(null);
	const [tickers, setTickers] = useState<TickerItem[]>(FALLBACK_TICKERS);

	// Interval jam real-time setiap 1 detik
	useEffect(() => {
		const updateClock = () => setNow(new Date());
		const initialTimer = setTimeout(updateClock, 0);
		const interval = setInterval(updateClock, 1000);

		return () => {
			clearTimeout(initialTimer);
			clearInterval(interval);
		};
	}, []);

	// Polling data live market setiap 30 detik
	useEffect(() => {
		let isMounted = true;

		async function loadLiveMarket() {
			try {
				const items = await fetchMarketTickers();
				if (isMounted && items.length > 0) {
					setTickers(items);
				}
			} catch {
				// Pertahankan data terakhir jika request gagal sementara
			}
		}

		loadLiveMarket();
		const marketInterval = setInterval(loadLiveMarket, pollingIntervalMs);

		return () => {
			isMounted = false;
			clearInterval(marketInterval);
		};
	}, [pollingIntervalMs]);

	const wibDate = now ? getWibDate(now) : null;
	const schedule = getTradingSchedule(wibDate);
	const clock = now ? getWibClockParts(now) : null;

	return {
		tickers,
		schedule,
		clock,
	};
}
