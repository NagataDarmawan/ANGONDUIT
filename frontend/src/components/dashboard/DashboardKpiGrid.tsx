"use client";

import type { PortfolioSummary } from "@/types/report.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";
import { StatCard } from "@/components/ui/StatCard";

interface DashboardKpiGridProps {
	summary: PortfolioSummary;
}

export function DashboardKpiGrid({ summary }: DashboardKpiGridProps) {
	const { isHidden } = useHideBalance();

	const fmtIdr = (val: number, signed = false) =>
		formatCurrency(val, "IDR", { isHidden, signed });

	const unrealizedPct =
		summary.totalCapitalIdr > 0
			? (summary.totalUnrealizedPnlIdr / summary.totalCapitalIdr) * 100
			: 0;

	return (
		<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
			<StatCard
				highlight
				label="Nilai Pasar Portofolio"
				value={fmtIdr(summary.totalMarketValueIdr)}
				sublabel={`Kurs: Rp ${summary.usdToIdrRate.toLocaleString("id-ID")}/USD`}
			/>

			<StatCard
				label="Modal Pokok Aktif"
				value={fmtIdr(summary.totalCapitalIdr)}
				sublabel="Dana tertanam saat ini"
			/>

			<StatCard
				label="Unrealized P/L"
				value={fmtIdr(summary.totalUnrealizedPnlIdr, true)}
				valueClassName={getPnlTextColor(summary.totalUnrealizedPnlIdr)}
				sublabel={`${unrealizedPct >= 0 ? "+" : ""}${unrealizedPct.toFixed(2)}% dari modal`}
				sublabelClassName={getPnlTextColor(unrealizedPct)}
			/>

			<StatCard
				label="Realized P/L & Dividen"
				value={fmtIdr(summary.totalRealizedPnlIdr, true)}
				valueClassName={getPnlTextColor(summary.totalRealizedPnlIdr)}
				sublabel={`Dividen: ${fmtIdr(summary.totalDividendIdr)}`}
				sublabelClassName="text-profit"
			/>
		</div>
	);
}
