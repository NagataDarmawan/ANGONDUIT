"use client";

import type React from "react";
import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, X } from "lucide-react";
import type { AssetItem } from "@/types/asset.type";
import { createTransactionInDb } from "@/services/transaction.service";
import { TransactionCommonFields } from "@/components/transactions/TransactionCommonFields";
import {
	isIdxStockAsset,
	toDisplayQuantity,
	toRawUnits,
} from "@/utils/asset-unit.util";

export type AssetTradeMode = "BELI" | "JUAL";

interface AssetTransactionModalProps {
	isOpen: boolean;
	asset: AssetItem;
	initialType: AssetTradeMode;
	onClose: () => void;
	onSuccess: () => Promise<void>;
}

function parseDecimal(raw: string): number {
	return Number(raw.trim().replace(",", "."));
}

export function AssetTransactionModal({
	isOpen,
	asset,
	initialType,
	onClose,
	onSuccess,
}: AssetTransactionModalProps) {
	const [type, setType] = useState<AssetTradeMode>(initialType);
	const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
	const [units, setUnits] = useState("");
	const [price, setPrice] = useState(() =>
		asset.currentPrice > 0 ? String(asset.currentPrice) : "",
	);
	const [fee, setFee] = useState("0");
	const [notes, setNotes] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	if (!isOpen) return null;

	const isSell = type === "JUAL";
	const isLot = isIdxStockAsset(asset.categoryName, asset.currency);
	const unitWord = isLot ? "lot" : "unit";
	const maxSellDisplayQty = toDisplayQuantity(asset.totalUnits, isLot);

	const formattedAvailableQty = new Intl.NumberFormat("id-ID", {
		maximumFractionDigits: 4,
	}).format(maxSellDisplayQty);

	const handleSwitchType = (nextType: AssetTradeMode) => {
		setType(nextType);
		setErrorMessage(null);
	};

	const handleSellAll = () => {
		setUnits(String(maxSellDisplayQty));
		setErrorMessage(null);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setErrorMessage(null);

		const parsedDisplayQty = parseDecimal(units);
		const parsedPrice = parseDecimal(price);
		const parsedFee = fee.trim() === "" ? 0 : parseDecimal(fee);

		if (Number.isNaN(parsedDisplayQty) || parsedDisplayQty <= 0) {
			setErrorMessage(`Jumlah ${unitWord} harus lebih besar dari 0.`);
			return;
		}

		if (isLot && !Number.isInteger(parsedDisplayQty)) {
			setErrorMessage(
				"Jumlah lot Saham Indonesia harus berupa bilangan bulat.",
			);
			return;
		}

		const rawUnits = toRawUnits(parsedDisplayQty, isLot);

		if (isSell && rawUnits > asset.totalUnits) {
			setErrorMessage(
				`Jumlah jual melebihi kepemilikan tersedia (${formattedAvailableQty} ${unitWord}).`,
			);
			return;
		}

		if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
			setErrorMessage("Harga eksekusi harus lebih besar dari 0.");
			return;
		}

		if (Number.isNaN(parsedFee) || parsedFee < 0) {
			setErrorMessage("Fee / pajak tidak valid.");
			return;
		}

		setSubmitting(true);
		try {
			await createTransactionInDb({
				assetId: asset.id,
				type,
				date: date || new Date().toISOString().slice(0, 10),
				units: rawUnits,
				price: parsedPrice,
				fee: parsedFee,
				notes: notes.trim() || undefined,
			});

			await onSuccess();
			onClose();
		} catch (err) {
			setErrorMessage(
				err instanceof Error ? err.message : "Gagal mencatat transaksi",
			);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
			<div className="w-full max-w-md rounded-2xl border border-border-subtle bg-bg-surface p-5 shadow-2xl">
				<div className="mb-4 flex items-start justify-between border-b border-border-subtle pb-3.5">
					<div>
						<div className="flex items-center gap-2">
							<span className="font-mono text-sm font-bold text-text-primary">
								{asset.ticker}
							</span>
							<span className="rounded-md border border-border-subtle bg-bg-elevated px-2 py-0.5 text-[10px] font-medium text-text-secondary">
								{asset.platformName} · {asset.currency}
							</span>
						</div>
						<p className="mt-0.5 text-[11px] text-text-muted">{asset.name}</p>
					</div>

					<button
						type="button"
						onClick={onClose}
						disabled={submitting}
						className="rounded-lg p-1 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary"
						aria-label="Tutup modal"
					>
						<X className="h-4 w-4" />
					</button>
				</div>

				<div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-border-subtle bg-bg-elevated p-1">
					<button
						type="button"
						onClick={() => handleSwitchType("BELI")}
						className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
							!isSell
								? "bg-profit text-white shadow-xs"
								: "text-text-secondary hover:text-profit"
						}`}
					>
						<ArrowDownLeft className="h-3.5 w-3.5" />
						<span>Beli (Tambah)</span>
					</button>
					<button
						type="button"
						onClick={() => handleSwitchType("JUAL")}
						disabled={asset.totalUnits <= 0}
						className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
							isSell
								? "bg-loss text-white shadow-xs"
								: "text-text-secondary hover:text-loss"
						}`}
					>
						<ArrowUpRight className="h-3.5 w-3.5" />
						<span>Jual (Realisasi)</span>
					</button>
				</div>

				{errorMessage && (
					<div className="mb-3.5 rounded-xl border border-loss/40 bg-loss/10 px-3 py-2 text-xs text-loss">
						{errorMessage}
					</div>
				)}

				<form onSubmit={handleSubmit} className="space-y-3.5">
					<TransactionCommonFields
						type={type}
						currency={asset.currency}
						isLot={isLot}
						date={date}
						onDateChange={setDate}
						fee={fee}
						onFeeChange={setFee}
						units={units}
						onUnitsChange={setUnits}
						unitsLabel={isLot ? "Jumlah Lot" : "Unit / Lembar"}
						unitsPlaceholder={
							isSell ? `Maks ${formattedAvailableQty}` : isLot ? "10" : "100"
						}
						unitsRequired
						unitsHeaderExtra={
							isSell && maxSellDisplayQty > 0 ? (
								<button
									type="button"
									onClick={handleSellAll}
									className="text-[10px] font-semibold text-accent hover:underline"
								>
									Jual Semua ({formattedAvailableQty} {unitWord})
								</button>
							) : null
						}
						price={price}
						onPriceChange={setPrice}
						priceLabel={isLot ? "Harga / Lembar" : "Harga Eksekusi"}
						pricePlaceholder="0"
						priceRequired
						notes={notes}
						onNotesChange={setNotes}
						notesPlaceholder={
							isSell
								? "Opsional (mis. Take profit hari ke-3)"
								: "Opsional (mis. DCA bulanan)"
						}
						estimateLabel={
							isSell ? "Estimasi Dana Diterima" : "Estimasi Total Modal"
						}
					/>

					<div className="flex items-center justify-end gap-2 pt-1">
						<button
							type="button"
							onClick={onClose}
							disabled={submitting}
							className="rounded-xl border border-border-strong px-3.5 py-2 text-xs font-medium text-text-secondary transition hover:bg-bg-elevated hover:text-text-primary"
						>
							Batal
						</button>
						<button
							type="submit"
							disabled={submitting}
							className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-60 ${
								isSell
									? "bg-loss hover:opacity-90"
									: "bg-profit hover:opacity-90"
							}`}
						>
							<span>
								{submitting
									? "Memproses..."
									: isSell
										? "Konfirmasi Jual"
										: "Konfirmasi Beli"}
							</span>
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
