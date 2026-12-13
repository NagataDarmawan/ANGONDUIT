"use client";

import { Wallet, TrendingUp, TrendingDown, Layers } from "lucide-react";
import type { PortfolioSummary } from "@/types/asset.type";
import { useHideBalance } from "@/hooks/useHideBalance";

interface PortfolioSummaryCardsProps {
	summary: PortfolioSummary;
	baseCurrency: "IDR" | "USD";
	usdToIdrRate: number;
}

export function PortfolioSummaryCards({
	summary,
	baseCurrency,
	usdToIdrRate,
}: PortfolioSummaryCardsProps) {
	const { isHidden } = useHideBalance();

	const formatMoney = (value: number) => {
		if (isHidden) return "••••••••";
		return new Intl.NumberFormat(baseCurrency === "IDR" ? "id-ID" : "en-US", {
			style: "currency",
			currency: baseCurrency,
			maximumFractionDigits: baseCurrency === "IDR" ? 0 : 2,
		}).format(value);
	};

	const isProfit = summary.totalUnrealizedPnl >= 0;

	return (
		<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
			{/* Total Nilai Pasar Portofolio */}
			<div className="rounded-2xl border border-border-subtle bg-bg-surface p-4 sm:p-5">
				<div className="flex items-center justify-between">
					<span className="font-mono text-[11px] font-medium uppercase tracking-wider text-text-muted">
						Nilai Pasar Portofolio
					</span>
					<span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent">
						<Wallet className="h-4 w-4" />
					</span>
				</div>
				<p className="mt-2 font-mono text-xl font-bold tabular-nums text-text-primary sm:text-2xl">
					{formatMoney(summary.totalMarketValue)}
				</p>
				<p className="mt-1 font-mono text-[11px] text-text-muted">
					Kurs Acuan: Rp {usdToIdrRate.toLocaleString("id-ID")}/USD
				</p>
			</div>

			{/* Total Modal Terinvestasi */}
			<div className="rounded-2xl border border-border-subtle bg-bg-surface p-4 sm:p-5">
				<div className="flex items-center justify-between">
					<span className="font-mono text-[11px] font-medium uppercase tracking-wider text-text-muted">
						Modal Terinvestasi
					</span>
					<span className="flex h-8 w-8 items-center justify-center rounded-xl bg-bg-elevated text-text-secondary">
						<Layers className="h-4 w-4" />
					</span>
				</div>
				<p className="mt-2 font-mono text-xl font-bold tabular-nums text-text-primary sm:text-2xl">
					{formatMoney(summary.totalInvestedValue)}
				</p>
				<p className="mt-1 text-[11px] text-text-muted">
					{summary.assetCount} instrumen aktif terdaftar
				</p>
			</div>

			{/* Unrealized Profit / Loss */}
			<div className="rounded-2xl border border-border-subtle bg-bg-surface p-4 sm:p-5">
				<div className="flex items-center justify-between">
					<span className="font-mono text-[11px] font-medium uppercase tracking-wider text-text-muted">
						Unrealized P/L
					</span>
					<span
						className={`flex h-8 w-8 items-center justify-center rounded-xl ${
							isProfit ? "bg-profit/15 text-profit" : "bg-loss-soft text-loss"
						}`}
					>
						{isProfit ? (
							<TrendingUp className="h-4 w-4" />
						) : (
							<TrendingDown className="h-4 w-4" />
						)}
					</span>
				</div>
				<p
					className={`mt-2 font-mono text-xl font-bold tabular-nums sm:text-2xl ${
						isProfit ? "text-profit" : "text-loss"
					}`}
				>
					{isHidden
						? "••••••••"
						: `${isProfit ? "+" : ""}${formatMoney(summary.totalUnrealizedPnl)}`}
				</p>
				<p
					className={`mt-1 font-mono text-xs font-semibold tabular-nums ${
						isProfit ? "text-profit" : "text-loss"
					}`}
				>
					{isHidden
						? "•••%"
						: `${isProfit ? "+" : ""}${summary.totalUnrealizedPnlPct.toFixed(2)}%`}
				</p>
			</div>
		</div>
	);
}
