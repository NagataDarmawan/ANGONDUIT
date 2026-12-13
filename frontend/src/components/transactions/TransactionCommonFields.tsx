"use client";

import type React from "react";
import type { TransactionActionType } from "@/types/asset.type";
import {
	calculateEstimatedTotal,
	formatCurrencyValue,
} from "@/utils/transaction.helper";
import { toRawUnits } from "@/utils/asset-unit.util";

export const TX_MODAL_INPUT_CLS =
	"w-full rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none";

interface TransactionCommonFieldsProps {
	type: TransactionActionType;
	currency: "IDR" | "USD";
	isLot?: boolean;
	date: string;
	onDateChange: (val: string) => void;
	fee: string;
	onFeeChange: (val: string) => void;
	units: string;
	onUnitsChange: (val: string) => void;
	unitsLabel: string;
	unitsPlaceholder: string;
	unitsRequired: boolean;
	unitsHeaderExtra?: React.ReactNode;
	price: string;
	onPriceChange: (val: string) => void;
	priceLabel: string;
	pricePlaceholder: string;
	priceRequired: boolean;
	notes: string;
	onNotesChange: (val: string) => void;
	notesPlaceholder: string;
	estimateLabel: string;
}

export function TransactionCommonFields({
	type,
	currency,
	isLot = false,
	date,
	onDateChange,
	fee,
	onFeeChange,
	units,
	onUnitsChange,
	unitsLabel,
	unitsPlaceholder,
	unitsRequired,
	unitsHeaderExtra,
	price,
	onPriceChange,
	priceLabel,
	pricePlaceholder,
	priceRequired,
	notes,
	onNotesChange,
	notesPlaceholder,
	estimateLabel,
}: TransactionCommonFieldsProps) {
	const parsedQty = Number(units.trim().replace(",", "."));
	const rawUnitsForEstimate =
		!Number.isNaN(parsedQty) && parsedQty > 0
			? String(toRawUnits(parsedQty, isLot))
			: units;

	const formattedEstimate = formatCurrencyValue(
		calculateEstimatedTotal(type, rawUnitsForEstimate, price, fee),
		currency,
	);

	return (
		<>
			<div className="grid grid-cols-2 gap-3">
				<div>
					<label className="mb-1 block text-xs font-medium text-text-secondary">
						Tanggal
					</label>
					<input
						type="date"
						required
						value={date}
						onChange={(e) => onDateChange(e.target.value)}
						className={TX_MODAL_INPUT_CLS}
					/>
				</div>

				<div>
					<label className="mb-1 block text-xs font-medium text-text-secondary">
						Fee / Pajak
					</label>
					<input
						type="text"
						inputMode="decimal"
						value={fee}
						onChange={(e) => onFeeChange(e.target.value)}
						placeholder="0"
						className={`${TX_MODAL_INPUT_CLS} font-mono tabular-nums`}
					/>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-3">
				<div>
					<div className="mb-1 flex items-center justify-between">
						<label className="text-xs font-medium text-text-secondary">
							{unitsLabel}
						</label>
						{unitsHeaderExtra}
					</div>
					<input
						type="text"
						inputMode="decimal"
						required={unitsRequired}
						value={units}
						onChange={(e) => onUnitsChange(e.target.value)}
						placeholder={unitsPlaceholder}
						className={`${TX_MODAL_INPUT_CLS} font-mono text-sm tabular-nums`}
					/>
				</div>

				<div>
					<label className="mb-1 block text-xs font-medium text-text-secondary">
						{priceLabel}
					</label>
					<input
						type="text"
						inputMode="decimal"
						required={priceRequired}
						value={price}
						onChange={(e) => onPriceChange(e.target.value)}
						placeholder={pricePlaceholder}
						className={`${TX_MODAL_INPUT_CLS} font-mono text-sm tabular-nums`}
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
					onChange={(e) => onNotesChange(e.target.value)}
					placeholder={notesPlaceholder}
					className={TX_MODAL_INPUT_CLS}
				/>
			</div>

			<div className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-elevated/60 px-3.5 py-2.5">
				<span className="text-[11px] font-medium text-text-muted">
					{estimateLabel}
				</span>
				<span className="font-mono text-sm font-bold tabular-nums text-text-primary">
					{formattedEstimate}
				</span>
			</div>
		</>
	);
}
