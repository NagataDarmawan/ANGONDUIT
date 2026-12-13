"use client";

import { useMarketFooter } from "@/hooks/useMarketFooter";
import { MarketTickerMarquee } from "./MarketTickerMarquee";
import { TradingSchedulePopover } from "./TradingSchedulePopover";

export function Footer() {
	const { tickers, schedule, clock } = useMarketFooter();

	return (
		<footer className="fixed right-0 bottom-0 left-0 z-30 hidden border-t border-accent/25 bg-bg-surface/95 backdrop-blur-xl lg:left-[72px] lg:block">
			{/* Garis Aksen Oranye Tipis di Batas Atas Footer */}
			<div className="h-[1px] w-full bg-gradient-to-r from-transparent via-accent/60 to-transparent" />

			<div className="flex h-9 items-center justify-between text-xs font-medium">
				<MarketTickerMarquee tickers={tickers} />
				<TradingSchedulePopover schedule={schedule} clock={clock} />
			</div>
		</footer>
	);
}
