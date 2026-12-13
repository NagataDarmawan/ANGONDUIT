"use client";

import { useDashboard } from "@/hooks/useDashboard";
import { DashboardKpiGrid } from "@/components/dashboard/DashboardKpiGrid";
import { WealthGrowthChartWidget } from "@/components/dashboard/WealthGrowthChartWidget";
import { AssetCompositionWidget } from "@/components/dashboard/AssetCompositionWidget";
import { TopHoldingsWidget } from "@/components/dashboard/TopHoldingsWidget";
import { RecentTransactionsWidget } from "@/components/dashboard/RecentTransactionsWidget";
import { IpoSummaryWidget } from "@/components/dashboard/IpoSummaryWidget";
import { NotificationModal } from "@/components/ui/NotificationModal";

export default function DashboardPage() {
	const {
		summary,
		transactions,
		ipoOrders,
		valuedAssets,
		isLoading,
		errorModal,
		setErrorModal,
	} = useDashboard();

	if (isLoading || !summary) {
		return (
			<div className="mx-auto max-w-6xl rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
				Memuat ringkasan terminal AngonDuit...
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			<DashboardKpiGrid summary={summary} />

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
				<div className="lg:col-span-7">
					<WealthGrowthChartWidget
						transactions={transactions}
						currentNetWorthIdr={summary.totalMarketValueIdr}
						currentCapitalIdr={summary.totalCapitalIdr}
						usdToIdrRate={summary.usdToIdrRate}
					/>
				</div>
				<div className="lg:col-span-5">
					<AssetCompositionWidget
						items={summary.allocationByCategory}
						totalMarketValueIdr={summary.totalMarketValueIdr}
					/>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
				<div className="lg:col-span-6">
					<TopHoldingsWidget assets={valuedAssets} baseCurrency="IDR" />
				</div>
				<div className="lg:col-span-6">
					<IpoSummaryWidget orders={ipoOrders} />
				</div>
			</div>

			<RecentTransactionsWidget transactions={transactions} />

			<NotificationModal
				isOpen={Boolean(errorModal)}
				type="error"
				title="Gagal Memuat Dashboard"
				message={errorModal}
				onClose={() => setErrorModal(null)}
			/>
		</div>
	);
}
