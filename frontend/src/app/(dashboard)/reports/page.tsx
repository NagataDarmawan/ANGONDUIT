"use client";

import { FileSpreadsheet, FileText } from "lucide-react";
import { useReport } from "@/hooks/useReport";
import { useHideBalance } from "@/hooks/useHideBalance";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";
import { AllocationBreakdownCard } from "@/components/reports/AllocationBreakdownCard";
import { StatCard } from "@/components/ui/StatCard";
import { NotificationModal } from "@/components/ui/NotificationModal";

export default function ReportsPage() {
	const { isHidden } = useHideBalance();
	const {
		summary,
		isLoading,
		exportingType,
		errorModal,
		setErrorModal,
		exportReport,
	} = useReport();

	const fmtIdr = (val: number, signed = false) =>
		formatCurrency(val, "IDR", { isHidden, signed });

	const unrealizedPct =
		summary && summary.totalCapitalIdr > 0
			? (summary.totalUnrealizedPnlIdr / summary.totalCapitalIdr) * 100
			: 0;

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
				<div>
					<h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
						Laporan & Analitik Portofolio
					</h1>
					<p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
						Evaluasi alokasi aset lintas kategori/platform serta ekspor data ke
						Excel atau CSV.
					</p>
				</div>

				<div className="flex gap-2">
					<button
						type="button"
						disabled={exportingType !== null}
						onClick={() => exportReport("csv")}
						className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-bg-surface px-3.5 py-2.5 text-xs font-semibold text-text-primary transition hover:border-accent/60 disabled:opacity-60"
					>
						<FileText className="h-3.5 w-3.5 text-text-secondary" />
						<span>
							{exportingType === "csv" ? "Mengunduh..." : "Ekspor CSV"}
						</span>
					</button>

					<button
						type="button"
						disabled={exportingType !== null}
						onClick={() => exportReport("excel")}
						className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:opacity-60"
					>
						<FileSpreadsheet className="h-3.5 w-3.5 stroke-[2.3]" />
						<span>
							{exportingType === "excel" ? "Mengunduh..." : "Ekspor Excel"}
						</span>
					</button>
				</div>
			</div>

			{isLoading || !summary ? (
				<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
					Menghitung ringkasan analitik portofolio...
				</div>
			) : (
				<>
					<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
						<StatCard
							highlight
							label="Nilai Pasar Portofolio"
							value={fmtIdr(summary.totalMarketValueIdr)}
							sublabel={`Kurs acuan: Rp ${summary.usdToIdrRate.toLocaleString("id-ID")}/USD`}
						/>

						<StatCard
							label="Total Modal Aktif"
							value={fmtIdr(summary.totalCapitalIdr)}
							sublabel="Pokok investasi tertanam"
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
							sublabel={`Termasuk dividen ${fmtIdr(summary.totalDividendIdr)}`}
							sublabelClassName="text-profit"
						/>
					</div>

					<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
						<AllocationBreakdownCard
							title="Alokasi Berdasarkan Kategori Aset"
							subtitle="Proporsi nilai pasar dan imbal hasil per kelas instrumen."
							items={summary.allocationByCategory}
							totalMarketValueIdr={summary.totalMarketValueIdr}
						/>

						<AllocationBreakdownCard
							title="Alokasi Berdasarkan Platform / Sekuritas"
							subtitle="Distribusi dana kelolaan pada tiap akun broker atau dompet."
							items={summary.allocationByPlatform}
							totalMarketValueIdr={summary.totalMarketValueIdr}
						/>
					</div>
				</>
			)}

			<NotificationModal
				isOpen={Boolean(errorModal)}
				type="error"
				title="Operasi Laporan Gagal"
				message={errorModal}
				onClose={() => setErrorModal(null)}
			/>
		</div>
	);
}
