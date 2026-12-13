"use client";

import type React from "react";
import { useState } from "react";
import { ArrowRightCircle } from "lucide-react";
import type { ConvertIpoFormValues, IpoTrackerItem } from "@/types/ipo.type";
import type { SelectOptionItem } from "@/types/transaction.type";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";

interface ConvertIpoModalProps {
	ipo: IpoTrackerItem | null;
	categories: SelectOptionItem[];
	platforms: SelectOptionItem[];
	onClose: () => void;
	onConfirm: (ipoId: string, values: ConvertIpoFormValues) => Promise<void>;
}

const INPUT_CLS =
	"w-full rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none";

export function ConvertIpoModal({
	ipo,
	categories,
	platforms,
	onClose,
	onConfirm,
}: ConvertIpoModalProps) {
	const defaultSahamCat =
		categories.find((c) => c.name.toLowerCase().includes("saham"))?.id ||
		categories[0]?.id ||
		"";

	const [form, setForm] = useState<ConvertIpoFormValues>(() => ({
		categoryId: defaultSahamCat,
		platformId: ipo?.platformId || platforms[0]?.id || "",
		fee: "0",
		transactionDate: ipo?.listingDate ? ipo.listingDate.slice(0, 10) : "",
	}));
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	if (!ipo) return null;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		setSubmitting(true);
		try {
			await onConfirm(ipo.id, {
				...form,
				transactionDate:
					form.transactionDate || new Date().toISOString().slice(0, 10),
			});
			onClose();
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Gagal mengonversi penjatahan IPO",
			);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<Modal
			isOpen={Boolean(ipo)}
			onClose={onClose}
			title={`Konversi IPO · ${ipo.ticker}`}
			subtitle={`Otomatis mencatat transaksi BELI ${ipo.allottedLots} lot (${ipo.allottedShares.toLocaleString("id-ID")} lembar) ke portofolio.`}
			maxWidthClass="max-w-md"
		>
			{error && (
				<div className="mb-3 rounded-xl border border-loss/30 bg-loss-soft px-3 py-2 text-xs text-loss">
					{error}
				</div>
			)}

			<form onSubmit={handleSubmit} className="space-y-3.5">
				<Select
					label="Kategori Aset Tujuan"
					required
					value={form.categoryId}
					onChange={(e) =>
						setForm((p) => ({ ...p, categoryId: e.target.value }))
					}
					options={categories.map((c) => ({ value: c.id, label: c.name }))}
				/>

				<Select
					label="Sekuritas / Platform Tujuan"
					required
					value={form.platformId}
					onChange={(e) =>
						setForm((p) => ({ ...p, platformId: e.target.value }))
					}
					options={platforms.map((p) => ({ value: p.id, label: p.name }))}
				/>

				<div className="grid grid-cols-2 gap-3">
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Tanggal Pencatatan
						</label>
						<input
							type="date"
							value={form.transactionDate}
							onChange={(e) =>
								setForm((p) => ({ ...p, transactionDate: e.target.value }))
							}
							className={INPUT_CLS}
						/>
					</div>
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Fee / Biaya (IDR)
						</label>
						<input
							type="text"
							inputMode="decimal"
							value={form.fee}
							onChange={(e) => setForm((p) => ({ ...p, fee: e.target.value }))}
							className={`${INPUT_CLS} font-mono tabular-nums`}
						/>
					</div>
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
						disabled={submitting || !form.categoryId || !form.platformId}
						className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:opacity-60"
					>
						<ArrowRightCircle className="h-3.5 w-3.5" />
						<span>{submitting ? "Mengonversi..." : "Konversi ke Aset"}</span>
					</button>
				</div>
			</form>
		</Modal>
	);
}
