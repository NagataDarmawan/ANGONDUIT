"use client";

import type React from "react";
import { useState } from "react";
import { Coins } from "lucide-react";
import type { AssetItem } from "@/types/asset.type";
import type { UpsertTransactionInput } from "@/services/transaction.service";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";

interface DividendFormModalProps {
	isOpen: boolean;
	defaultDate: string;
	onClose: () => void;
	assets: AssetItem[];
	onSubmit: (payload: UpsertTransactionInput) => Promise<void>;
}

const INPUT_CLS =
	"w-full rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none";

export function DividendFormModal({
	isOpen,
	defaultDate,
	onClose,
	assets,
	onSubmit,
}: DividendFormModalProps) {
	const [assetId, setAssetId] = useState(assets[0]?.id || "");
	const [date, setDate] = useState(defaultDate);
	const [grossAmount, setGrossAmount] = useState("");
	const [fee, setFee] = useState("0");
	const [notes, setNotes] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const selectedAsset = assets.find((a) => a.id === assetId);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);

		const parsedGross = Number(grossAmount.trim().replace(",", "."));
		const parsedFee = Math.max(0, Number(fee.trim().replace(",", ".")) || 0);

		if (!assetId) {
			setError("Instrumen / emiten wajib dipilih");
			return;
		}
		if (!date) {
			setError("Tanggal pencairan dividen wajib diisi");
			return;
		}
		if (Number.isNaN(parsedGross) || parsedGross <= 0) {
			setError("Nominal dividen wajib lebih dari 0");
			return;
		}

		setSubmitting(true);
		try {
			await onSubmit({
				assetId,
				type: "DIVIDEN",
				date,
				units: 0,
				price: parsedGross,
				fee: parsedFee,
				...(notes.trim() ? { notes: notes.trim() } : {}),
			});
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal mencatat dividen");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="Catat Penerimaan Dividen"
			subtitle="Tercatat otomatis sebagai mutasi DIVIDEN pada platform instrumen terkait."
			maxWidthClass="max-w-md"
		>
			{error && (
				<div className="mb-3 rounded-xl border border-loss/30 bg-loss-soft px-3 py-2 text-xs text-loss">
					{error}
				</div>
			)}

			<form onSubmit={handleSubmit} className="space-y-3.5">
				<Select
					label="Instrumen / Emiten"
					required
					value={assetId}
					onChange={(e) => setAssetId(e.target.value)}
					options={assets.map((a) => ({
						value: a.id,
						label: `${a.ticker} — ${a.name} (${a.platformName})`,
					}))}
				/>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Tanggal Cair
						</label>
						<input
							type="date"
							required
							value={date}
							onChange={(e) => setDate(e.target.value)}
							className={INPUT_CLS}
						/>
					</div>
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Dividen ({selectedAsset?.currency || "IDR"})
						</label>
						<input
							type="text"
							inputMode="decimal"
							required
							value={grossAmount}
							onChange={(e) => setGrossAmount(e.target.value)}
							placeholder="150000"
							className={`${INPUT_CLS} font-mono tabular-nums`}
						/>
					</div>
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Pajak / Fee
						</label>
						<input
							type="text"
							inputMode="decimal"
							value={fee}
							onChange={(e) => setFee(e.target.value)}
							className={`${INPUT_CLS} font-mono tabular-nums`}
						/>
					</div>
				</div>

				<div>
					<label className="mb-1 block text-xs font-medium text-text-secondary">
						Catatan
					</label>
					<input
						type="text"
						value={notes}
						onChange={(e) => setNotes(e.target.value)}
						placeholder="Mis. Dividen Final Tahun Buku 2025"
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
						disabled={submitting || assets.length === 0}
						className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:opacity-60"
					>
						<Coins className="h-3.5 w-3.5" />
						<span>{submitting ? "Menyimpan..." : "Simpan Dividen"}</span>
					</button>
				</div>
			</form>
		</Modal>
	);
}
