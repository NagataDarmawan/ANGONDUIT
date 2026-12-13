"use client";

import { RefreshCw, Search } from "lucide-react";
import { useLogs } from "@/hooks/useLogs";
import { ActivityLogTable } from "@/components/logs/ActivityLogTable";
import { NotificationModal } from "@/components/ui/NotificationModal";

export default function ActivityLogsPage() {
	const {
		logs,
		isLoading,
		actionFilter,
		setActionFilter,
		searchQuery,
		setSearchQuery,
		errorModal,
		setErrorModal,
		loadLogs,
	} = useLogs();

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
				<div>
					<h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
						Log Aktivitas & Audit Trail
					</h1>
					<p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
						Riwayat perubahan data aset, transaksi, e-IPO, dan konfigurasi akun.
					</p>
				</div>

				<button
					type="button"
					onClick={loadLogs}
					disabled={isLoading}
					className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-bg-surface px-4 py-2.5 text-xs font-semibold text-text-primary hover:border-accent/60 disabled:opacity-60"
				>
					<RefreshCw
						className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
					/>
					<span>Muat Ulang</span>
				</button>
			</div>

			<div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-3.5 sm:flex-row sm:items-center">
				<div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
					{["ALL", "CREATE", "UPDATE", "DELETE"].map((act) => (
						<button
							key={act}
							type="button"
							onClick={() => setActionFilter(act)}
							className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold whitespace-nowrap ${
								actionFilter === act
									? "bg-accent text-bg-base"
									: "bg-bg-elevated/70 text-text-secondary hover:text-text-primary"
							}`}
						>
							{act === "ALL" ? "Semua Aksi" : act}
						</button>
					))}
				</div>

				<div className="relative w-full sm:w-64">
					<Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
					<input
						type="text"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Cari entitas atau deskripsi..."
						className="w-full rounded-xl border border-border-strong bg-bg-elevated py-2 pr-3 pl-9 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
					/>
				</div>
			</div>

			{isLoading ? (
				<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
					Memuat riwayat log aktivitas...
				</div>
			) : (
				<ActivityLogTable logs={logs} />
			)}

			<NotificationModal
				isOpen={Boolean(errorModal)}
				type="error"
				title="Gagal Memuat Log"
				message={errorModal}
				onClose={() => setErrorModal(null)}
			/>
		</div>
	);
}
