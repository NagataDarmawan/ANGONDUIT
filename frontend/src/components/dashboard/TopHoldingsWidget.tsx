"use client";

import Link from "next/link";
import { ChevronRight, TrendingUp } from "lucide-react";
import type { AssetWithValuation } from "@/types/asset.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";

interface TopHoldingsWidgetProps {
	assets: AssetWithValuation[];
	baseCurrency: "IDR" | "USD";
}

export function TopHoldingsWidget({
	assets,
	baseCurrency,
}: TopHoldingsWidgetProps) {
	const { isHidden } = useHideBalance();

	const topAssets = [...assets]
		.filter((a) => a.marketValueInBase > 0)
		.sort((a, b) => b.marketValueInBase - a.marketValueInBase)
		.slice(0, 5);

	return (
		<div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
			<div className="mb-3 flex items-start justify-between">
				<div className="flex items-start gap-2.5">
					<TrendingUp className="mt-0.5 h-4 w-4 text-accent" />
					<div>
						<h2 className="text-sm font-bold text-text-primary">
							Top Holdings Portofolio
						</h2>
						<p className="mt-0.5 text-[11px] text-text-muted">
							5 posisi dengan bobot nilai pasar terbesar
						</p>
					</div>
				</div>

				<Link
					href="/assets"
					className="inline-flex items-center gap-0.5 text-xs font-semibold text-accent hover:text-accent-hover"
				>
					<span>Portofolio</span>
					<ChevronRight className="h-3.5 w-3.5" />
				</Link>
			</div>

			{topAssets.length === 0 ? (
				<p className="py-8 text-center text-xs text-text-muted">
					Belum ada aset aktif dalam portofolio.
				</p>
			) : (
				<div className="space-y-2.5">
					{topAssets.map((asset) => (
						<Link
							key={asset.id}
							href={`/assets/${asset.id}`}
							className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-elevated/30 px-3.5 py-2.5 transition hover:border-accent/50"
						>
							<div className="min-w-0">
								<div className="flex items-center gap-2">
									<span className="font-mono text-xs font-bold text-text-primary">
										{asset.ticker}
									</span>
									<Badge variant="accent">{asset.categoryCode}</Badge>
								</div>
								<p className="mt-0.5 truncate text-[11px] text-text-muted">
									{asset.name} · {asset.platformName}
								</p>
							</div>

							<div className="text-right font-mono tabular-nums">
								<p className="text-xs font-bold text-text-primary">
									{formatCurrency(asset.marketValueInBase, baseCurrency, {
										isHidden,
									})}
								</p>
								<p
									className={`text-[11px] font-semibold ${getPnlTextColor(
										asset.unrealizedPnlInBase,
									)}`}
								>
									{isHidden
										? "•••%"
										: `${asset.unrealizedPnlInBase > 0 ? "+" : ""}${asset.unrealizedPnlPct.toFixed(2)}%`}
								</p>
							</div>
						</Link>
					))}
				</div>
			)}
		</div>
	);
}
