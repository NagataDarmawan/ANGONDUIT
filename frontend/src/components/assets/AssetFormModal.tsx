"use client";

import type React from "react";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Info, Save } from "lucide-react";
import type {
	AssetCurrency,
	AssetFormValues,
	AssetItem,
} from "@/types/asset.type";
import type {
	AssetCategoryItem,
	AssetPlatformItem,
} from "@/types/settings.type";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { isIdxStockAsset, toDisplayQuantity } from "@/utils/asset-unit.util";

interface AssetFormModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (values: AssetFormValues, editingId?: string) => Promise<void>;
	categories: AssetCategoryItem[];
	platforms: AssetPlatformItem[];
	editingAsset?: AssetItem | null;
}

const CURRENCY_OPTIONS = [
	{ value: "IDR", label: "IDR" },
	{ value: "USD", label: "USD" },
];

const INPUT_CLS =
	"w-full rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

function parsePositiveNumber(raw?: string): number {
	if (!raw) return NaN;
	const normalized = raw.trim().replace(",", ".");
	const num = Number(normalized);
	return Number.isFinite(num) && num > 0 ? num : NaN;
}

function parseNonNegativeNumber(raw?: string): number {
	if (raw === undefined || raw.trim() === "") return NaN;
	const normalized = raw.trim().replace(",", ".");
	const num = Number(normalized);
	return Number.isFinite(num) && num >= 0 ? num : NaN;
}

export function AssetFormModal({
	isOpen,
	onClose,
	onSubmit,
	categories,
	platforms,
	editingAsset,
}: AssetFormModalProps) {
	const initialCategoryId = editingAsset?.categoryId || categories[0]?.id || "";
	const initialCurrency = editingAsset?.currency || "IDR";
	const initialCategoryName =
		categories.find((c) => c.id === initialCategoryId)?.name ??
		editingAsset?.categoryName;
	const initialIsLot = isIdxStockAsset(initialCategoryName, initialCurrency);

	const [form, setForm] = useState<AssetFormValues>(() => ({
		ticker: editingAsset?.ticker || "",
		name: editingAsset?.name || "",
		categoryId: initialCategoryId,
		platformId: editingAsset?.platformId || platforms[0]?.id || "",
		currency: initialCurrency,
		currentPrice: editingAsset ? String(editingAsset.currentPrice) : "",
		initialUnits: editingAsset
			? String(toDisplayQuantity(editingAsset.totalUnits, initialIsLot))
			: "",
		initialPrice: editingAsset ? String(editingAsset.averagePrice) : "",
		initialFee: "0",
	}));
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const isEditing = Boolean(editingAsset);
	const selectedCategoryName = categories.find(
		(c) => c.id === form.categoryId,
	)?.name;
	const isLot = isIdxStockAsset(selectedCategoryName, form.currency);

	const validationError = useMemo(() => {
		if (!form.ticker.trim()) return "Ticker / Kode aset wajib diisi.";
		if (!form.name.trim()) return "Nama aset wajib diisi.";
		if (!form.categoryId) return "Kategori aset wajib dipilih.";
		if (!form.platformId) return "Platform wajib dipilih.";

		const currentPrice = parsePositiveNumber(form.currentPrice);
		if (Number.isNaN(currentPrice)) {
			return "Harga Pasar / NAB Terkini wajib diisi dan lebih dari 0.";
		}

		if (!isEditing) {
			const initialUnits = parsePositiveNumber(form.initialUnits);
			if (Number.isNaN(initialUnits)) {
				return isLot
					? "Lot Awal wajib diisi dan lebih dari 0."
					: "Unit Awal wajib diisi dan lebih dari 0.";
			}

			const initialPrice = parsePositiveNumber(form.initialPrice);
			if (Number.isNaN(initialPrice)) {
				return "Harga Beli wajib diisi dan lebih dari 0.";
			}

			const initialFee = parseNonNegativeNumber(form.initialFee);
			if (Number.isNaN(initialFee)) {
				return "Fee wajib diisi (isi 0 jika tanpa biaya).";
			}
		}

		return null;
	}, [form, isEditing, isLot]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (validationError) {
			setError(validationError);
			return;
		}

		setError(null);
		setSubmitting(true);
		try {
			await onSubmit(
				{
					...form,
					ticker: form.ticker.trim().toUpperCase(),
					name: form.name.trim(),
					currentPrice: form.currentPrice.trim().replace(",", "."),
					initialUnits: form.initialUnits?.trim().replace(",", "."),
					initialPrice: form.initialPrice?.trim().replace(",", "."),
					initialFee: (form.initialFee?.trim() || "0").replace(",", "."),
				},
				editingAsset?.id,
			);
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan aset");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title={
				editingAsset ? `Edit Aset ${editingAsset.ticker}` : "Tambah Aset Baru"
			}
			subtitle="Lengkapi seluruh informasi instrumen, platform, harga pasar, serta posisi pembelian awal."
			maxWidthClass="max-w-lg"
		>
			{error && (
				<div className="mb-3 rounded-xl border border-loss/30 bg-loss-soft px-3 py-2 text-xs text-loss">
					{error}
				</div>
			)}

			<form onSubmit={handleSubmit} className="space-y-4">
				<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Ticker / Kode <span className="text-loss">*</span>
						</label>
						<input
							type="text"
							required
							value={form.ticker}
							onChange={(e) =>
								setForm((p) => ({ ...p, ticker: e.target.value.toUpperCase() }))
							}
							placeholder="BBRI / RDPU"
							className={`${INPUT_CLS} uppercase`}
						/>
					</div>

					<div className="sm:col-span-2">
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Nama Aset <span className="text-loss">*</span>
						</label>
						<input
							type="text"
							required
							value={form.name}
							onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
							placeholder="Bank Rakyat Indonesia / TRIM Kas 2"
							className={INPUT_CLS}
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
					<Select
						label="Kategori *"
						required
						value={form.categoryId}
						onChange={(e) =>
							setForm((p) => ({ ...p, categoryId: e.target.value }))
						}
						options={categories.map((cat) => ({
							value: cat.id,
							label: cat.name,
						}))}
					/>

					<Select
						label="Platform *"
						required
						value={form.platformId}
						onChange={(e) =>
							setForm((p) => ({ ...p, platformId: e.target.value }))
						}
						options={platforms.map((plt) => ({
							value: plt.id,
							label: plt.name,
						}))}
					/>

					<Select
						label="Mata Uang *"
						value={form.currency}
						onChange={(e) =>
							setForm((p) => ({
								...p,
								currency: e.target.value as AssetCurrency,
							}))
						}
						options={CURRENCY_OPTIONS}
					/>
				</div>

				<div>
					<label className="mb-1 block text-xs font-medium text-text-secondary">
						Harga Pasar / NAB Terkini <span className="text-loss">*</span>
					</label>
					<input
						type="text"
						required
						inputMode="decimal"
						value={form.currentPrice}
						onChange={(e) =>
							setForm((p) => ({ ...p, currentPrice: e.target.value }))
						}
						placeholder="2078.1426"
						className={`${INPUT_CLS} font-mono tabular-nums`}
					/>
				</div>

				<div className="space-y-3 rounded-xl border border-border-subtle bg-bg-elevated/50 p-3.5">
					<div>
						<p className="text-xs font-semibold text-text-primary">
							{isEditing
								? "Ringkasan Posisi Kepemilikan"
								: "Pembelian Perdana (Wajib Diisi)"}
						</p>
						{!isEditing && (
							<p className="text-[11px] text-text-muted">
								{isLot
									? "Otomatis mencatat transaksi BELI pertama (1 lot = 100 lembar)."
									: "Otomatis mencatat transaksi BELI pertama sesuai unit dan harga beli."}
							</p>
						)}
					</div>

					{isEditing && (
						<div className="flex items-start gap-2 rounded-xl border border-accent/30 bg-accent-soft px-3 py-2.5 text-[11px] leading-relaxed text-text-secondary">
							<Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
							<p>
								Total {isLot ? "lot" : "unit"}, rata-rata harga beli, dan fee
								dihitung otomatis dari riwayat transaksi. Jika terjadi kesalahan
								input awal, silakan ubah langsung pada{" "}
								<Link
									href="/transactions"
									onClick={onClose}
									className="font-semibold text-accent underline hover:opacity-80"
								>
									Modul Transaksi
								</Link>
								.
							</p>
						</div>
					)}

					<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
						<div>
							<label className="mb-1 block text-[11px] font-medium text-text-secondary">
								{isEditing
									? isLot
										? "Total Lot"
										: "Total Unit"
									: isLot
										? "Lot Awal *"
										: "Unit Awal *"}
							</label>
							<input
								type="text"
								required={!isEditing}
								inputMode="decimal"
								disabled={isEditing}
								value={form.initialUnits ?? ""}
								onChange={(e) =>
									setForm((p) => ({ ...p, initialUnits: e.target.value }))
								}
								placeholder="1"
								className={`${INPUT_CLS} font-mono text-xs tabular-nums`}
							/>
						</div>

						<div>
							<label className="mb-1 block text-[11px] font-medium text-text-secondary">
								{isEditing ? "Avg Beli" : "Harga Beli *"}
							</label>
							<input
								type="text"
								required={!isEditing}
								inputMode="decimal"
								disabled={isEditing}
								value={form.initialPrice ?? ""}
								onChange={(e) =>
									setForm((p) => ({ ...p, initialPrice: e.target.value }))
								}
								placeholder="4500"
								className={`${INPUT_CLS} font-mono text-xs tabular-nums`}
							/>
						</div>

						<div>
							<label className="mb-1 block text-[11px] font-medium text-text-secondary">
								{isEditing ? "Fee" : "Fee *"}
							</label>
							<input
								type="text"
								required={!isEditing}
								inputMode="decimal"
								disabled={isEditing}
								value={form.initialFee ?? "0"}
								onChange={(e) =>
									setForm((p) => ({ ...p, initialFee: e.target.value }))
								}
								placeholder="0"
								className={`${INPUT_CLS} font-mono text-xs tabular-nums`}
							/>
						</div>
					</div>
				</div>

				<div className="mt-6 flex items-center justify-between gap-2 border-t border-border-subtle pt-4">
					<p className="text-[11px] text-text-muted">
						{validationError
							? `* ${validationError}`
							: "Semua kolom siap disimpan."}
					</p>

					<div className="flex gap-2">
						<button
							type="button"
							onClick={onClose}
							className="rounded-xl border border-border-strong px-4 py-2 text-xs font-medium text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
						>
							Batal
						</button>
						<button
							type="submit"
							disabled={submitting || Boolean(validationError)}
							className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
						>
							<Save className="h-3.5 w-3.5" />
							<span>{submitting ? "Menyimpan..." : "Simpan"}</span>
						</button>
					</div>
				</div>
			</form>
		</Modal>
	);
}
