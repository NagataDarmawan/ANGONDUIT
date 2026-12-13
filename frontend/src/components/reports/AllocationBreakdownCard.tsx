"use client";

import type { AllocationSummary } from "@/types/report.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";

interface AllocationBreakdownCardProps {
	title: string;
	subtitle: string;
	items: AllocationSummary[];
	totalMarketValueIdr: number;
}

export function AllocationBreakdownCard({
	title,
	subtitle,
	items,
	totalMarketValueIdr,
}: AllocationBreakdownCardProps) {
	const { isHidden } = useHideBalance();

	const sortedItems = [...items].sort((a, b) => b.valueIdr - a.valueIdr);

	const fmtIdr = (val: number, signed = false) =>
		formatCurrency(val, "IDR", { isHidden, signed });

	return (
		<div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
			<div className="mb-4 border-b border-border-subtle pb-3">
				<h2 className="text-sm font-bold text-text-primary">{title}</h2>
				<p className="mt-0.5 text-xs text-text-muted">{subtitle}</p>
			</div>

			{sortedItems.length === 0 ? (
				<p className="py-6 text-center text-xs text-text-muted">
					Belum ada data alokasi portofolio.
				</p>
			) : (
				<div className="space-y-4">
					{sortedItems.map((item) => {
						const sharePct =
							totalMarketValueIdr > 0
								? (item.valueIdr / totalMarketValueIdr) * 100
								: 0;
						const pnlIdr = item.valueIdr - item.capitalIdr;
						const pnlPct =
							item.capitalIdr > 0 ? (pnlIdr / item.capitalIdr) * 100 : 0;

						return (
							<div key={item.name} className="space-y-1.5">
								<div className="flex items-baseline justify-between gap-2">
									<div className="flex items-center gap-2">
										<span className="text-xs font-semibold text-text-primary">
											{item.name}
										</span>
										<span className="rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent">
											{sharePct.toFixed(1)}%
										</span>
									</div>

									<div className="text-right font-mono text-xs tabular-nums">
										<span className="font-bold text-text-primary">
											{fmtIdr(item.valueIdr)}
										</span>
										<span
											className={`ml-2 text-[11px] ${getPnlTextColor(pnlIdr)}`}
										>
											({pnlIdr >= 0 ? "+" : ""}
											{pnlPct.toFixed(1)}%)
										</span>
									</div>
								</div>

								<div className="h-2 w-full overflow-hidden rounded-full bg-bg-elevated">
									<div
										className="h-full rounded-full bg-accent transition-all duration-300"
										style={{
											width: `${Math.min(100, Math.max(0, sharePct))}%`,
										}}
									/>
								</div>

								<div className="flex justify-between font-mono text-[11px] text-text-muted">
									<span>Modal: {fmtIdr(item.capitalIdr)}</span>
									<span className={getPnlTextColor(pnlIdr)}>
										P/L: {fmtIdr(pnlIdr, true)}
									</span>
								</div>
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
