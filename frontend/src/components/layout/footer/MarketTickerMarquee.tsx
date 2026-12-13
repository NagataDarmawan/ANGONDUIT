"use client";

import type { TickerItem } from "@/types/market.type";

interface MarketTickerMarqueeProps {
	tickers: TickerItem[];
}

export function MarketTickerMarquee({ tickers }: MarketTickerMarqueeProps) {
	return (
		<div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,black_calc(100%-28px),transparent_100%)]">
			<div className="animate-terminal-marquee flex w-max flex-nowrap items-center gap-7 px-4 whitespace-nowrap hover:[animation-play-state:paused]">
				{[...tickers, ...tickers].map((item, idx) => (
					<div
						key={`${item.symbol}-${idx}`}
						className="inline-flex shrink-0 items-center gap-1.5 tabular-nums"
					>
						<span className="font-semibold text-text-primary">
							{item.symbol}
						</span>
						<span className="text-text-primary">{item.price}</span>

						{item.direction === "up" && (
							<span className="inline-flex items-center gap-0.5 text-profit">
								<span className="text-[10px]">▲</span>
								<span>
									{item.change} {item.percent}
								</span>
							</span>
						)}

						{item.direction === "down" && (
							<span className="inline-flex items-center gap-0.5 text-loss">
								<span className="text-[10px]">▼</span>
								<span>
									{item.change} {item.percent}
								</span>
							</span>
						)}

						{item.direction === "neutral" && (
							<span className="text-text-muted">
								{item.change} {item.percent}
							</span>
						)}
					</div>
				))}
			</div>
		</div>
	);
}
