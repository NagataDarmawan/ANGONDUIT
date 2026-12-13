"use client";

import { useEffect, useRef } from "react";
import { Vela } from "@luxalgo/vela";
import type { OhlcvBar } from "@/types/market.type";

interface VelaCandlestickChartProps {
	bars: OhlcvBar[];
	timeframe: string;
}

export function VelaCandlestickChart({
	bars,
	timeframe,
}: VelaCandlestickChartProps) {
	const containerRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const container = containerRef.current;
		if (!container || bars.length === 0) return;

		const velaBars = bars.map((bar) => ({
			time: bar.time * 1000, // Vela expects epoch milliseconds
			open: bar.open,
			high: bar.high,
			low: bar.low,
			close: bar.close,
			volume: bar.volume,
		}));

		const chart = new Vela(container, {
			data: velaBars,
			timeframe,
			theme: "dark",
		});

		return () => {
			const disposable = chart as unknown as {
				dispose?: () => void;
				destroy?: () => void;
			};
			if (typeof disposable.dispose === "function") {
				disposable.dispose();
			} else if (typeof disposable.destroy === "function") {
				disposable.destroy();
			}
			container.innerHTML = "";
		};
	}, [bars, timeframe]);

	return (
		<div className="relative h-[460px] w-full overflow-hidden rounded-2xl border border-border-subtle bg-[#0B0F17] sm:h-[540px]">
			<div ref={containerRef} className="h-full w-full" />
		</div>
	);
}
