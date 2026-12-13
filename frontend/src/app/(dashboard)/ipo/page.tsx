"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { IpoTrackerItem } from "@/types/ipo.type";
import { useIpos } from "@/hooks/useIpos";
import { useHideBalance } from "@/hooks/useHideBalance";
import { IPO_STATUS_TABS } from "@/constants/ipo.constant";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";
import { IpoListTable } from "@/components/ipo/IpoListTable";
import { IpoFormModal } from "@/components/ipo/IpoFormModal";
import { ConvertIpoModal } from "@/components/ipo/ConvertIpoModal";
import { StatCard } from "@/components/ui/StatCard";
import { NotificationModal } from "@/components/ui/NotificationModal";

export default function IpoTrackerPage() {
	const { isHidden } = useHideBalance();
	const {
		ipos,
		filteredIpos,
		categories,
		platforms,
		isLoading,
		statusFilter,
		setStatusFilter,
		summary,
		errorModal,
		setErrorModal,
		saveIpo,
		convertIpo,
	} = useIpos();

	const [formOpen, setFormOpen] = useState(false);
	const [editingIpo, setEditingIpo] = useState<IpoTrackerItem | null>(null);
	const [convertingIpo, setConvertingIpo] = useState<IpoTrackerItem | null>(
		null,
	);

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
				<div>
					<h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
						e-IPO Tracker & Penjatahan
					</h1>
					<p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
						Pantau antrean pesanan e-IPO, hitung alokasi dana, dan realisasi
						cuan penjatahan.
					</p>
				</div>

				<button
					type="button"
					onClick={() => {
						setEditingIpo(null);
						setFormOpen(true);
					}}
					className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-bg-base transition hover:bg-accent-hover"
				>
					<Plus className="h-4 w-4 stroke-[2.5]" />
					<span>Tambah Pantauan IPO</span>
				</button>
			</div>

			<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
				<StatCard
					label="Total Dana Dipesan"
					value={formatCurrency(summary.totalOrderedIdr, "IDR", { isHidden })}
					sublabel={`${ipos.length} emiten dalam pantauan`}
				/>

				<StatCard
					label="Total Modal Terjatah"
					value={formatCurrency(summary.totalAllottedIdr, "IDR", { isHidden })}
					valueClassName="text-accent"
					sublabel="Modal efektif hasil penjatahan"
				/>

				<StatCard
					label="Potensi P/L Listing"
					value={formatCurrency(summary.totalPotentialPnl, "IDR", {
						isHidden,
						signed: true,
					})}
					valueClassName={getPnlTextColor(summary.totalPotentialPnl)}
					sublabel="Estimasi unrealized belum terjual"
				/>

				<StatCard
					label="Pendapatan / Realisasi IPO"
					value={formatCurrency(summary.totalRealizedPnl, "IDR", {
						isHidden,
						signed: true,
					})}
					valueClassName={getPnlTextColor(summary.totalRealizedPnl)}
					sublabel={`Dari ${summary.realizedCount} IPO terjual`}
				/>
			</div>

			<div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-border-subtle bg-bg-surface p-3">
				{IPO_STATUS_TABS.map((tab) => (
					<button
						key={tab.key}
						type="button"
						onClick={() => setStatusFilter(tab.key)}
						className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
							statusFilter === tab.key
								? "bg-accent text-bg-base"
								: "bg-bg-elevated/70 text-text-secondary hover:text-text-primary"
						}`}
					>
						{tab.label}
					</button>
				))}
			</div>

			{isLoading ? (
				<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
					Memuat daftar e-IPO dari MySQL...
				</div>
			) : (
				<IpoListTable
					ipos={filteredIpos}
					onConvert={(ipo) => setConvertingIpo(ipo)}
					onEdit={(ipo) => {
						setEditingIpo(ipo);
						setFormOpen(true);
					}}
				/>
			)}

			<IpoFormModal
				key={editingIpo ? editingIpo.id : formOpen ? "new-ipo" : "closed-ipo"}
				isOpen={formOpen}
				onClose={() => setFormOpen(false)}
				onSubmit={saveIpo}
				platforms={platforms}
				editingIpo={editingIpo}
			/>

			<ConvertIpoModal
				key={convertingIpo ? `convert-${convertingIpo.id}` : "closed-convert"}
				ipo={convertingIpo}
				categories={categories}
				platforms={platforms}
				onClose={() => setConvertingIpo(null)}
				onConfirm={convertIpo}
			/>

			<NotificationModal
				isOpen={Boolean(errorModal)}
				type="error"
				title="Operasi IPO Gagal"
				message={errorModal}
				onClose={() => setErrorModal(null)}
			/>
		</div>
	);
}
