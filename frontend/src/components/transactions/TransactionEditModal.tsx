"use client";

import type React from "react";
import { useState } from "react";
import { Check, X } from "lucide-react";
import type { AssetItem, TransactionActionType } from "@/types/asset.type";
import type {
	OrderTicketSubmitValues,
	TransactionItem,
} from "@/types/transaction.type";
import {
	TransactionCommonFields,
	TX_MODAL_INPUT_CLS,
} from "@/components/transactions/TransactionCommonFields";
import {
	isIdxStockAsset,
	toDisplayQuantity,
	toRawUnits,
} from "@/utils/asset-unit.util";

interface TransactionEditModalProps {
	transaction: TransactionItem | null;
	assets?: AssetItem[];
	onClose: () => void;
	onSubmit: (
		values: OrderTicketSubmitValues,
		editingId?: string,
	) => Promise<void>;
}

const TX_TYPES: TransactionActionType[] = [
	"BELI",
	"JUAL",
	"DIVIDEN",
	"DEPOSIT",
	"PENARIKAN",
	"PENYESUAIAN",
];

export function TransactionEditModal({
	transaction,
	assets = [],
	onClose,
	onSubmit,
}: TransactionEditModalProps) {
	if (!transaction) return null;

	const matchedAsset = assets.find((a) => a.id === transaction.assetId);
	const isLot = isIdxStockAsset(
		matchedAsset?.categoryName,
		transaction.asset.currency,
	);

	return (
		<TransactionEditModalInner
			key={transaction.id}
			transaction={transaction}
			isLot={isLot}
			onClose={onClose}
			onSubmit={onSubmit}
		/>
	);
}

function TransactionEditModalInner({
	transaction,
	isLot,
	onClose,
	onSubmit,
}: {
	transaction: TransactionItem;
	isLot: boolean;
	onClose: () => void;
	onSubmit: (
		values: OrderTicketSubmitValues,
		editingId?: string,
	) => Promise<void>;
}) {
	const [type, setType] = useState<TransactionActionType>(transaction.type);
	const [date, setDate] = useState(() =>
		transaction.date ? transaction.date.slice(0, 10) : "",
	);
	const [units, setUnits] = useState(() =>
		String(toDisplayQuantity(transaction.units, isLot)),
	);
	const [price, setPrice] = useState(() => String(transaction.price));
	const [fee, setFee] = useState(() => String(transaction.fee));
	const [notes, setNotes] = useState(() => transaction.notes || "");
	const [submitting, setSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const isAdjustment = type === "PENYESUAIAN";
	const isDividend = type === "DIVIDEN";

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setErrorMessage(null);
		setSubmitting(true);

		try {
			const parsedQty = Number(units.trim().replace(",", "."));
			const rawUnits =
				isDividend && !units.trim()
					? "0"
					: !Number.isNaN(parsedQty)
						? String(toRawUnits(parsedQty, isLot))
						: units;

			await onSubmit(
				{
					assetId: transaction.assetId,
					type,
					date: date || new Date().toISOString().slice(0, 10),
					units: rawUnits,
					price: isAdjustment && !price.trim() ? "0" : price,
					fee: fee.trim() === "" ? "0" : fee,
					notes,
				},
				transaction.id,
			);
			onClose();
		} catch (err) {
			setErrorMessage(
				err instanceof Error ? err.message : "Gagal memperbarui transaksi",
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
							<h2 className="text-sm font-bold text-text-primary">
								Edit Mutasi · {transaction.asset.ticker}
							</h2>
							<span className="rounded-md border border-border-subtle bg-bg-elevated px-2 py-0.5 text-[10px] font-medium text-text-secondary">
								{transaction.platform.name} · {transaction.asset.currency}
							</span>
						</div>
						<p className="mt-0.5 text-[11px] text-text-muted">
							{transaction.asset.name}
						</p>
					</div>

					<button
						type="button"
						onClick={onClose}
						disabled={submitting}
						className="rounded-lg p-1 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary"
						aria-label="Tutup modal edit"
					>
						<X className="h-4 w-4" />
					</button>
				</div>

				{errorMessage && (
					<div className="mb-3.5 rounded-xl border border-loss/40 bg-loss/10 px-3 py-2 text-xs text-loss">
						{errorMessage}
					</div>
				)}

				<form onSubmit={handleSubmit} className="space-y-3.5">
					<div>
						<label className="mb-1 block text-xs font-medium text-text-secondary">
							Jenis Transaksi
						</label>
						<select
							value={type}
							onChange={(e) => setType(e.target.value as TransactionActionType)}
							className={`${TX_MODAL_INPUT_CLS} font-semibold`}
						>
							{TX_TYPES.map((t) => (
								<option key={t} value={t}>
									{t}
								</option>
							))}
						</select>
					</div>

					<TransactionCommonFields
						type={type}
						currency={transaction.asset.currency}
						isLot={isLot}
						date={date}
						onDateChange={setDate}
						fee={fee}
						onFeeChange={setFee}
						units={units}
						onUnitsChange={setUnits}
						unitsLabel={
							isAdjustment
								? isLot
									? "Lot Akhir Baru"
									: "Unit Akhir Baru"
								: isDividend
									? isLot
										? "Lot (Opsional)"
										: "Unit (Opsional)"
									: isLot
										? "Jumlah Lot"
										: "Unit / Lembar"
						}
						unitsPlaceholder={isDividend ? "0" : isLot ? "10" : "100"}
						unitsRequired={!isDividend}
						price={price}
						onPriceChange={setPrice}
						priceLabel={
							isAdjustment
								? "Avg Harga (0 = Tetap)"
								: isDividend
									? "Nominal Dividen"
									: isLot
										? "Harga / Lembar"
										: "Harga / NAB"
						}
						pricePlaceholder="0"
						priceRequired={!isAdjustment}
						notes={notes}
						onNotesChange={setNotes}
						notesPlaceholder="Opsional"
						estimateLabel="Estimasi Total Nominal"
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
							className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:opacity-60"
						>
							<Check className="h-3.5 w-3.5 stroke-[2.5]" />
							<span>{submitting ? "Menyimpan..." : "Perbarui Transaksi"}</span>
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
