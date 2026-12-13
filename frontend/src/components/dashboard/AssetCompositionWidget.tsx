"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { AllocationSummary } from "@/types/report.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { formatCurrency } from "@/utils/format-currency.util";

interface AssetCompositionWidgetProps {
	items: AllocationSummary[];
	totalMarketValueIdr: number;
}

const DOT_COLORS = [
	"bg-orange-500",
	"bg-emerald-500",
	"bg-sky-500",
	"bg-amber-400",
	"bg-purple-400",
	"bg-slate-400",
	"bg-teal-500",
];

export function AssetCompositionWidget({
	items,
	totalMarketValueIdr,
}: AssetCompositionWidgetProps) {
	const { isHidden } = useHideBalance();

	const sorted = [...items]
		.filter((i) => i.valueIdr > 0)
		.sort((a, b) => b.valueIdr - a.valueIdr);

	return (
		<div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-surface p-5">
			<div>
				<div className="flex items-start justify-between">
					<div>
						<h2 className="text-sm font-bold text-text-primary">
							Komposisi Aset
						</h2>
						<p className="mt-0.5 text-[11px] text-text-muted">
							Distribusi {sorted.length} kategori kekayaan aktif
						</p>
					</div>
					<Link
						href="/reports"
						className="inline-flex items-center gap-0.5 text-xs font-semibold text-accent hover:text-accent-hover"
					>
						<span>Detail</span>
						<ChevronRight className="h-3.5 w-3.5" />
					</Link>
				</div>

				<div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-bg-elevated">
					{sorted.map((item, idx) => {
						const pct =
							totalMarketValueIdr > 0
								? (item.valueIdr / totalMarketValueIdr) * 100
								: 0;
						return (
							<div
								key={item.name}
								style={{ width: `${pct}%` }}
								className={`${DOT_COLORS[idx % DOT_COLORS.length]} h-full transition-all duration-300`}
								title={`${item.name}: ${pct.toFixed(1)}%`}
							/>
						);
					})}
				</div>

				{sorted.length === 0 ? (
					<p className="py-8 text-center text-xs text-text-muted">
						Belum ada kategori aset aktif.
					</p>
				) : (
					<div className="mt-4 space-y-2.5">
						{sorted.map((item, idx) => {
							const pct =
								totalMarketValueIdr > 0
									? (item.valueIdr / totalMarketValueIdr) * 100
									: 0;

							return (
								<div
									key={item.name}
									className="flex items-center justify-between text-xs"
								>
									<div className="flex items-center gap-2.5">
										<span
											className={`h-2 w-2 rounded-full ${DOT_COLORS[idx % DOT_COLORS.length]}`}
										/>
										<span className="font-medium text-text-primary">
											{item.name}
										</span>
									</div>

									<div className="flex items-center gap-4 font-mono tabular-nums">
										<span className="text-text-secondary">
											{formatCurrency(item.valueIdr, "IDR", { isHidden })}
										</span>
										<span className="w-11 text-right font-bold text-text-primary">
											{pct.toFixed(1)}%
										</span>
									</div>
								</div>
							);
						})}
					</div>
				)}
			</div>

			<p className="mt-5 border-t border-border-subtle/70 pt-3 text-[11px] text-text-muted">
				Saldo kas tercatat dalam kategori tersendiri tanpa sinkronisasi arus kas
				harian.
			</p>
		</div>
	);
}
