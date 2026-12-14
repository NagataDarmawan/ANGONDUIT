"use client";

import type React from "react";
import { useMemo, useState } from "react";
import { Lock, Rocket } from "lucide-react";
import type {
	IpoFormValues,
	IpoTrackerItem,
	IpoTrackingStatus,
} from "@/types/ipo.type";
import type { SelectOptionItem } from "@/types/transaction.type";
import { IPO_STATUS_LABELS } from "@/constants/ipo.constant";
import { formatCurrency } from "@/utils/format-currency.util";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";

interface IpoFormModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (values: IpoFormValues, editingId?: string) => Promise<void>;
	platforms: SelectOptionItem[];
	editingIpo: IpoTrackerItem | null;
}

const IPO_STATUS_OPTIONS = (
	Object.keys(IPO_STATUS_LABELS) as IpoTrackingStatus[]
).map((key) => ({
	value: key,
	label: IPO_STATUS_LABELS[key],
}));

const INPUT_CLS =
	"w-full rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-55";

function toDateInput(iso: string | null | undefined): string {
	return iso ? iso.slice(0, 10) : "";
}

export function IpoFormModal({
	isOpen,
	onClose,
	onSubmit,
	platforms,
	editingIpo,
}: IpoFormModalProps) {
	const isLocked = Boolean(editingIpo?.isConverted);

	const [form, setForm] = useState<IpoFormValues>(() => ({
		platformId: editingIpo?.platformId || platforms[0]?.id || "",
		companyName: editingIpo?.companyName || "",
		ticker: editingIpo?.ticker || "",
		offerPrice: editingIpo ? String(editingIpo.offerPrice) : "",
		finalPrice:
			editingIpo?.finalPrice !== null && editingIpo?.finalPrice !== undefined
				? String(editingIpo.finalPrice)
				: "",
		offerStartDate: toDateInput(editingIpo?.offerStartDate),
		offerEndDate: toDateInput(editingIpo?.offerEndDate),
		listingDate: toDateInput(editingIpo?.listingDate),
		status: editingIpo?.status || "DIPANTAU",
		orderedLots: editingIpo ? String(editingIpo.orderedLots) : "0",
		allottedLots: editingIpo ? String(editingIpo.allottedLots) : "0",
		notes: editingIpo?.notes || "",
	}));

	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const patch = (next: Partial<IpoFormValues>) =>
		setForm((prev) => ({ ...prev, ...next }));

	const preview = useMemo(() => {
		const offer = Math.max(0, Number(form.offerPrice.replace(",", ".")) || 0);
		const final = Math.max(0, Number(form.finalPrice.replace(",", ".")) || 0);
		const effective = final > 0 ? final : offer;
		const ordered = Math.max(0, Math.floor(Number(form.orderedLots) || 0));
		const allotted = Math.max(0, Math.floor(Number(form.allottedLots) || 0));

		const orderedAmount = ordered * 100 * offer;
		const realizedAmount = allotted * 100 * effective;
		const refundAmount = Math.max(0, orderedAmount - realizedAmount);
		const ratio = ordered > 0 ? (allotted / ordered) * 100 : 0;

		return { orderedAmount, realizedAmount, refundAmount, ratio };
	}, [
		form.offerPrice,
		form.finalPrice,
		form.orderedLots,
		form.allottedLots,
	]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		setSubmitting(true);
		try {
			await onSubmit(form, editingIpo?.id);
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan data IPO");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title={
				editingIpo ? `Edit IPO · ${editingIpo.ticker}` : "Tambah Pantauan e-IPO"
			}
			subtitle={
				isLocked
					? "IPO sudah dikonversi ke Portofolio. Hanya jadwal dan catatan yang dapat diperbarui."
					: "Catat harga penawaran, jadwal, lot pesanan, dan hasil penjatahan sebelum dikonversi ke portofolio."
			}
		>
			{error && (
				<div className="mb-3 rounded-xl border border-loss/30 bg-loss-soft px-3 py-2 text-xs text-loss">
					{error}
				</div>
			)}

			{isLocked && (
				<div className="mb-3.5 flex items-start gap-2 rounded-xl border border-accent/30 bg-accent-soft px-3 py-2.5 text-[11px] text-accent">
					<Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
					<span>
						Data emiten, sekuritas, status, harga, dan jumlah lot dikunci karena
						sudah tercatat sebagai transaksi beli di Portofolio.
					</span>
				</div>
			)}

			<form onSubmit={handleSubmit} className="space-y-3.5">
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Ticker
						</label>
						<input
							type="text"
							required
							disabled={isLocked}
							value={form.ticker}
							onChange={(e) => patch({ ticker: e.target.value.toUpperCase() })}
							placeholder="CUAN"
							className={`${INPUT_CLS} font-mono uppercase`}
						/>
					</div>
					<div className="sm:col-span-2">
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Nama Perusahaan
						</label>
						<input
							type="text"
							required
							disabled={isLocked}
							value={form.companyName}
							onChange={(e) => patch({ companyName: e.target.value })}
							placeholder="PT Petrindo Jaya Kreasi Tbk"
							className={INPUT_CLS}
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<Select
						label="Sekuritas / Platform"
						disabled={isLocked}
						value={form.platformId}
						onChange={(e) => patch({ platformId: e.target.value })}
						placeholderOption="-- Pilih Sekuritas --"
						options={platforms.map((p) => ({ value: p.id, label: p.name }))}
					/>
					<Select
						label="Status"
						disabled={isLocked}
						value={form.status}
						onChange={(e) =>
							patch({ status: e.target.value as IpoTrackingStatus })
						}
						options={IPO_STATUS_OPTIONS}
					/>
				</div>

				<div className="grid grid-cols-2 gap-3">
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Harga Penawaran (IDR)
						</label>
						<input
							type="text"
							inputMode="decimal"
							required
							disabled={isLocked}
							value={form.offerPrice}
							onChange={(e) => patch({ offerPrice: e.target.value })}
							placeholder="180"
							className={`${INPUT_CLS} font-mono tabular-nums`}
						/>
					</div>
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Harga Final IPO (Opsional)
						</label>
						<input
							type="text"
							inputMode="decimal"
							disabled={isLocked}
							value={form.finalPrice}
							onChange={(e) => patch({ finalPrice: e.target.value })}
							placeholder="150 (jika berbeda)"
							className={`${INPUT_CLS} font-mono tabular-nums`}
						/>
					</div>
				</div>

				<div className="grid grid-cols-3 gap-3">
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Mulai Offering
						</label>
						<input
							type="date"
							value={form.offerStartDate}
							onChange={(e) => patch({ offerStartDate: e.target.value })}
							className={INPUT_CLS}
						/>
					</div>
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Akhir Offering
						</label>
						<input
							type="date"
							value={form.offerEndDate}
							onChange={(e) => patch({ offerEndDate: e.target.value })}
							className={INPUT_CLS}
						/>
					</div>
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Tanggal Listing
						</label>
						<input
							type="date"
							value={form.listingDate}
							onChange={(e) => patch({ listingDate: e.target.value })}
							className={INPUT_CLS}
						/>
					</div>
				</div>

				<div className="grid grid-cols-2 gap-3">
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Lot Pesan
						</label>
						<input
							type="text"
							inputMode="numeric"
							disabled={isLocked}
							value={form.orderedLots}
							onChange={(e) => patch({ orderedLots: e.target.value })}
							className={`${INPUT_CLS} font-mono tabular-nums`}
						/>
					</div>
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Lot Penjatahan
						</label>
						<input
							type="text"
							inputMode="numeric"
							disabled={isLocked}
							value={form.allottedLots}
							onChange={(e) => patch({ allottedLots: e.target.value })}
							className={`${INPUT_CLS} font-mono tabular-nums`}
						/>
					</div>
				</div>

				{/* Ringkasan Kalkulasi Penjatahan Real-Time */}
				<div className="grid grid-cols-3 gap-2 rounded-xl border border-border-subtle bg-bg-elevated/40 p-3 text-[11px]">
					<div>
						<span className="block text-text-muted">Dana Pesanan</span>
						<span className="font-mono font-semibold tabular-nums text-text-primary">
							{formatCurrency(preview.orderedAmount, "IDR")}
						</span>
					</div>
					<div>
						<span className="block text-text-muted">
							Modal Jatah ({preview.ratio.toFixed(1)}%)
						</span>
						<span className="font-mono font-semibold tabular-nums text-accent">
							{formatCurrency(preview.realizedAmount, "IDR")}
						</span>
					</div>
					<div className="text-right">
						<span className="block text-text-muted">Dana Refund</span>
						<span className="font-mono font-semibold tabular-nums text-text-secondary">
							{formatCurrency(preview.refundAmount, "IDR")}
						</span>
					</div>
				</div>

				<div>
					<label className="mb-1 block text-xs font-medium text-text-secondary">
						Catatan
					</label>
					<input
						type="text"
						value={form.notes}
						onChange={(e) => patch({ notes: e.target.value })}
						placeholder="Opsional (mis. Rentang book building 100-200, Pooling)"
						className={INPUT_CLS}
					/>
				</div>

				<div className="mt-5 flex justify-end gap-2 border-t border-border-subtle pt-4">
					<button
						type="button"
						onClick={onClose}
						className="rounded-xl border border-border-strong px-4 py-2 text-xs font-medium text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
					>
						Batal
					</button>
					<button
						type="submit"
						disabled={submitting}
						className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:opacity-60"
					>
						<Rocket className="h-3.5 w-3.5" />
						<span>
							{submitting
								? "Menyimpan..."
								: editingIpo
									? "Perbarui IPO"
									: "Simpan IPO"}
						</span>
					</button>
				</div>
			</form>
		</Modal>
	);
}