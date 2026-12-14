"use client";

import type React from "react";
import { useMemo, useState } from "react";
import { ArrowRightCircle } from "lucide-react";
import type { ConvertIpoFormValues, IpoTrackerItem } from "@/types/ipo.type";
import type { SelectOptionItem } from "@/types/transaction.type";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";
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

	const defaultDate = ipo?.listingDate ? ipo.listingDate.slice(0, 10) : "";

	const [form, setForm] = useState<ConvertIpoFormValues>(() => ({
		categoryId: defaultSahamCat,
		platformId: ipo?.platformId || platforms[0]?.id || "",
		fee: "0",
		transactionDate: defaultDate,
		isSold: false,
		sellPrice: "",
		sellFee: "0",
		sellDate: defaultDate,
	}));
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const estimatedSellPnl = useMemo(() => {
		if (!ipo || !form.isSold) return null;
		const sellPrice = Number(form.sellPrice.replace(",", ".")) || 0;
		if (sellPrice <= 0) return null;
		const buyFee = Math.max(0, Number(form.fee.replace(",", ".")) || 0);
		const sellFee = Math.max(0, Number(form.sellFee.replace(",", ".")) || 0);
		const shares =
			ipo.allottedShares > 0 ? ipo.allottedShares : ipo.allottedLots * 100;
		const totalBuyCost = ipo.realizedAmount + buyFee;
		const netSellProceeds = shares * sellPrice - sellFee;
		return netSellProceeds - totalBuyCost;
	}, [ipo, form.isSold, form.sellPrice, form.fee, form.sellFee]);

	if (!ipo) return null;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		setSubmitting(true);
		try {
			const fallbackDate = new Date().toISOString().slice(0, 10);
			const txDate = form.transactionDate || fallbackDate;
			await onConfirm(ipo.id, {
				...form,
				transactionDate: txDate,
				sellDate: form.sellDate || txDate,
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
			subtitle={`Mencatat transaksi BELI ${ipo.allottedLots} lot (${ipo.allottedShares.toLocaleString("id-ID")} lembar) ke portofolio.`}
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
							Fee Beli (IDR)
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

				{/* Opsi Rekap Historis: Saham sudah dijual */}
				<div className="rounded-xl border border-border-subtle bg-bg-elevated/40 p-3">
					<label className="flex cursor-pointer items-start gap-2.5 text-xs">
						<input
							type="checkbox"
							checked={form.isSold}
							onChange={(e) =>
								setForm((p) => ({ ...p, isSold: e.target.checked }))
							}
							className="mt-0.5 h-3.5 w-3.5 rounded border-border-strong accent-accent"
						/>
						<div>
							<span className="font-medium text-text-primary">
								Saham ini sudah langsung dijual (Rekap Historis)
							</span>
							<p className="mt-0.5 text-[11px] text-text-muted">
								Centang jika ingin sekalian mencatat transaksi JUAL seluruh lot
								penjatahan ke portofolio.
							</p>
						</div>
					</label>

					{form.isSold && (
						<div className="mt-3 space-y-3 border-t border-border-subtle pt-3">
							<div className="grid grid-cols-2 gap-3">
								<div>
									<label className="mb-1 block text-xs font-medium text-text-secondary">
										Harga Jual (IDR)
									</label>
									<input
										type="text"
										inputMode="decimal"
										required={form.isSold}
										value={form.sellPrice}
										onChange={(e) =>
											setForm((p) => ({ ...p, sellPrice: e.target.value }))
										}
										placeholder="Contoh: 250"
										className={`${INPUT_CLS} font-mono tabular-nums`}
									/>
								</div>
								<div>
									<label className="mb-1 block text-xs font-medium text-text-secondary">
										Fee Jual / Pajak (IDR)
									</label>
									<input
										type="text"
										inputMode="decimal"
										value={form.sellFee}
										onChange={(e) =>
											setForm((p) => ({ ...p, sellFee: e.target.value }))
										}
										placeholder="0"
										className={`${INPUT_CLS} font-mono tabular-nums`}
									/>
								</div>
							</div>

							<div className="grid grid-cols-2 items-end gap-3">
								<div>
									<label className="mb-1 block text-xs font-medium text-text-secondary">
										Tanggal Jual
									</label>
									<input
										type="date"
										value={form.sellDate}
										onChange={(e) =>
											setForm((p) => ({ ...p, sellDate: e.target.value }))
										}
										className={INPUT_CLS}
									/>
								</div>
								{estimatedSellPnl !== null && (
									<div className="rounded-lg bg-bg-surface px-2.5 py-1.5 text-right">
										<span className="block text-[10px] text-text-muted">
											Estimasi Realized P/L
										</span>
										<span
											className={`font-mono text-xs font-bold tabular-nums ${getPnlTextColor(
												estimatedSellPnl,
											)}`}
										>
											{formatCurrency(estimatedSellPnl, "IDR", {
												signed: true,
											})}
										</span>
									</div>
								)}
							</div>
						</div>
					)}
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