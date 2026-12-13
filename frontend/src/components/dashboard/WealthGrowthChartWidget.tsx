"use client";

import { useState, useMemo } from "react";
import type { TransactionItem } from "@/types/transaction.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { formatCurrency } from "@/utils/format-currency.util";

interface WealthGrowthChartWidgetProps {
	transactions: TransactionItem[];
	currentNetWorthIdr: number;
	currentCapitalIdr: number;
	usdToIdrRate: number;
}

type RangeKey = "1M" | "3M" | "6M" | "YTD" | "1Y" | "ALL";
const RANGES: RangeKey[] = ["1M", "3M", "6M", "YTD", "1Y", "ALL"];

export function WealthGrowthChartWidget({
	transactions,
	currentNetWorthIdr,
	currentCapitalIdr,
	usdToIdrRate,
}: WealthGrowthChartWidgetProps) {
	const { isHidden } = useHideBalance();
	const [range, setRange] = useState<RangeKey>("6M");

	const points = useMemo(() => {
		const sorted = [...transactions].sort((a, b) =>
			a.date.localeCompare(b.date),
		);
		const monthBuckets = new Map<string, { capital: number; wealth: number }>();

		let runningCap = 0;
		let runningWealth = 0;

		for (const tx of sorted) {
			const rate = tx.asset.currency === "USD" ? usdToIdrRate : 1;
			const amtIdr = tx.totalAmount * rate;

			if (tx.type === "BELI" || tx.type === "DEPOSIT") {
				runningCap += amtIdr;
				runningWealth += amtIdr;
			} else if (tx.type === "JUAL" || tx.type === "PENARIKAN") {
				runningCap = Math.max(0, runningCap - amtIdr);
				runningWealth = Math.max(0, runningWealth - amtIdr);
			} else if (tx.type === "DIVIDEN") {
				runningWealth += amtIdr;
			}

			const ym = tx.date.slice(0, 7);
			monthBuckets.set(ym, { capital: runningCap, wealth: runningWealth });
		}

		const entries = Array.from(monthBuckets.entries()).map(([ym, val]) => {
			const [y, m] = ym.split("-").map(Number);
			const label = new Date(y, (m || 1) - 1, 1).toLocaleDateString("id-ID", {
				month: "short",
			});
			return { ym, label, ...val };
		});

		if (entries.length > 0) {
			entries[entries.length - 1] = {
				...entries[entries.length - 1],
				capital: currentCapitalIdr,
				wealth: currentNetWorthIdr,
			};
		} else {
			entries.push({
				ym: "NOW",
				label: "Kini",
				capital: currentCapitalIdr,
				wealth: currentNetWorthIdr,
			});
		}

		const sliceCount: Record<RangeKey, number> = {
			"1M": 2,
			"3M": 3,
			"6M": 6,
			YTD: 12,
			"1Y": 12,
			ALL: entries.length,
		};
		return entries.slice(-sliceCount[range]);
	}, [
		transactions,
		currentNetWorthIdr,
		currentCapitalIdr,
		usdToIdrRate,
		range,
	]);

	const fmtIdr = (val: number) => formatCurrency(val, "IDR", { isHidden });

	const latestLabel = points[points.length - 1]?.label ?? "Kini";
	const maxVal = Math.max(1, ...points.flatMap((p) => [p.wealth, p.capital]));
	const minVal =
		Math.min(...points.flatMap((p) => [p.wealth, p.capital])) * 0.85;
	const span = Math.max(1, maxVal - minVal);

	const W = 520;
	const H = 150;
	const getX = (i: number) =>
		points.length === 1 ? W / 2 : (i / (points.length - 1)) * (W - 24) + 12;
	const getY = (v: number) => H - 14 - ((v - minVal) / span) * (H - 30);

	const wealthCoords = points.map((p, i) => ({
		x: getX(i),
		y: getY(p.wealth),
	}));
	const capCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.capital) }));

	const wealthPath = wealthCoords
		.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`)
		.join(" ");
	const capPath = capCoords
		.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`)
		.join(" ");
	const areaPath =
		wealthCoords.length > 1
			? `${wealthPath} L ${wealthCoords[wealthCoords.length - 1].x} ${H} L ${wealthCoords[0].x} ${H} Z`
			: "";

	return (
		<div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-surface p-5">
			<div>
				<div className="flex flex-wrap items-start justify-between gap-2">
					<div>
						<h2 className="text-sm font-bold text-text-primary">
							Perkembangan Nilai Kekayaan
						</h2>
						<p className="mt-0.5 text-[11px] text-text-muted">
							Perbandingan Net Worth terhadap Modal Investasi ({latestLabel})
						</p>
					</div>

					<div className="flex items-center gap-1 rounded-xl border border-border-subtle bg-bg-elevated/60 p-1">
						{RANGES.map((r) => (
							<button
								key={r}
								type="button"
								onClick={() => setRange(r)}
								className={`rounded-lg px-2 py-1 font-mono text-[10px] font-semibold transition ${
									range === r
										? "bg-accent text-bg-base"
										: "text-text-muted hover:text-text-primary"
								}`}
							>
								{r}
							</button>
						))}
					</div>
				</div>

				<div className="mt-4 flex flex-wrap gap-6">
					<div>
						<div className="flex items-center gap-1.5 text-[11px] text-text-muted">
							<span className="h-2 w-2 rounded-full bg-accent" />
							<span>Net Worth ({latestLabel})</span>
						</div>
						<p className="mt-0.5 font-mono text-base font-bold tabular-nums text-text-primary">
							{fmtIdr(currentNetWorthIdr)}
						</p>
					</div>

					<div>
						<div className="flex items-center gap-1.5 text-[11px] text-text-muted">
							<span className="h-2 w-2 rounded-full bg-text-muted" />
							<span>Modal Investasi</span>
						</div>
						<p className="mt-0.5 font-mono text-base font-bold tabular-nums text-text-secondary">
							{fmtIdr(currentCapitalIdr)}
						</p>
					</div>
				</div>
			</div>

			<div className="mt-4">
				<svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full overflow-visible">
					<defs>
						<linearGradient id="wealthAreaGrad" x1="0" y1="0" x2="0" y2="1">
							<stop
								offset="0%"
								stopColor="var(--color-accent)"
								stopOpacity="0.28"
							/>
							<stop
								offset="100%"
								stopColor="var(--color-accent)"
								stopOpacity="0"
							/>
						</linearGradient>
					</defs>

					{[0.25, 0.5, 0.75].map((ratio) => (
						<line
							key={ratio}
							x1={0}
							x2={W}
							y1={H * ratio}
							y2={H * ratio}
							stroke="currentColor"
							strokeDasharray="3 3"
							className="text-border-subtle"
						/>
					))}

					{areaPath && <path d={areaPath} fill="url(#wealthAreaGrad)" />}
					{capCoords.length > 1 && (
						<path
							d={capPath}
							fill="none"
							stroke="currentColor"
							strokeWidth="1.5"
							strokeDasharray="4 4"
							className="text-text-muted"
						/>
					)}
					{wealthCoords.length > 1 && (
						<path
							d={wealthPath}
							fill="none"
							stroke="var(--color-accent)"
							strokeWidth="2.2"
						/>
					)}

					{wealthCoords.map((c, idx) => (
						<circle
							key={points[idx].ym}
							cx={c.x}
							cy={c.y}
							r={idx === wealthCoords.length - 1 ? 4.5 : 3}
							fill={
								idx === wealthCoords.length - 1
									? "var(--color-accent)"
									: "var(--color-bg-surface)"
							}
							stroke="var(--color-accent)"
							strokeWidth="2"
						/>
					))}
				</svg>

				<div className="mt-1 flex justify-between px-2 font-mono text-[10px] text-text-muted">
					{points.map((p) => (
						<span key={p.ym}>{p.label}</span>
					))}
				</div>
			</div>
		</div>
	);
}
