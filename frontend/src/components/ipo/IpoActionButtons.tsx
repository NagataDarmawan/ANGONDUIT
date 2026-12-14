"use client";

import Link from "next/link";
import { ArrowRightCircle, CheckCircle2, Pencil } from "lucide-react";
import type { IpoTrackerItem, IpoTrackingStatus } from "@/types/ipo.type";

interface IpoActionButtonsProps {
	ipo: IpoTrackerItem;
	compact?: boolean;
	onConvert: (ipo: IpoTrackerItem) => void;
	onEdit: (ipo: IpoTrackerItem) => void;
}

const CONVERTIBLE_STATUSES: IpoTrackingStatus[] = [
	"MENDAPAT_PENJATAHAN",
	"SELESAI",
];

export function IpoActionButtons({
	ipo,
	compact = false,
	onConvert,
	onEdit,
}: IpoActionButtonsProps) {
	const canConvert =
		!ipo.isConverted &&
		ipo.allottedLots > 0 &&
		CONVERTIBLE_STATUSES.includes(ipo.status);

	return (
		<div className="inline-flex items-center gap-1.5">
			{ipo.isConverted && ipo.convertedAssetId ? (
				<Link
					href={`/assets/${ipo.convertedAssetId}`}
					title="Lihat aset hasil konversi di Portofolio"
					className="inline-flex items-center gap-1 rounded-lg border border-profit/30 bg-profit/10 px-2.5 py-1.5 text-[11px] font-semibold text-profit transition hover:bg-profit/20"
				>
					<CheckCircle2 className="h-3.5 w-3.5" />
					<span>{compact ? "Aset" : "Lihat Aset"}</span>
				</Link>
			) : canConvert ? (
				<button
					type="button"
					onClick={() => onConvert(ipo)}
					title="Konversi hasil penjatahan ke Portofolio"
					className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-[11px] font-semibold text-bg-base transition hover:bg-accent-hover"
				>
					<ArrowRightCircle className="h-3.5 w-3.5" />
					<span>{compact ? "Konversi" : "Konversi ke Aset"}</span>
				</button>
			) : null}

			<button
				type="button"
				onClick={() => onEdit(ipo)}
				title="Edit data & status IPO"
				className="inline-flex items-center gap-1 rounded-lg border border-border-strong bg-bg-elevated px-2.5 py-1.5 text-[11px] font-medium text-text-secondary transition hover:border-accent/50 hover:text-text-primary"
			>
				<Pencil className="h-3.5 w-3.5" />
				{!compact && <span>Edit</span>}
			</button>
		</div>
	);
}