"use client";

import Link from "next/link";
import { ArrowRightCircle, CheckCircle2, Edit3 } from "lucide-react";
import type { IpoTrackerItem } from "@/types/ipo.type";

interface IpoActionButtonsProps {
	ipo: IpoTrackerItem;
	compact?: boolean;
	onConvert: (ipo: IpoTrackerItem) => void;
	onEdit: (ipo: IpoTrackerItem) => void;
}

export function IpoActionButtons({
	ipo,
	compact = false,
	onConvert,
	onEdit,
}: IpoActionButtonsProps) {
	const hasDirectSale = ipo.soldPrice !== null && ipo.soldPrice > 0;
	const canConvert = !ipo.isConverted && !hasDirectSale && ipo.allottedLots > 0;

	return (
		<div className="inline-flex items-center gap-1.5">
			{ipo.isConverted && ipo.convertedAssetId ? (
				<Link
					href={`/assets/${ipo.convertedAssetId}`}
					title="Lihat detail aset di Portofolio untuk jual atau pantau"
					className="inline-flex items-center gap-1 rounded-lg border border-profit/30 bg-profit/10 px-2.5 py-1 text-[11px] font-medium text-profit hover:underline"
				>
					<CheckCircle2 className="h-3 w-3" />
					<span>Portofolio</span>
				</Link>
			) : (
				canConvert && (
					<button
						type="button"
						onClick={() => onConvert(ipo)}
						title="Konversi penjatahan menjadi aset portofolio"
						className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-semibold text-bg-base transition hover:bg-accent-hover"
					>
						<ArrowRightCircle className="h-3 w-3" />
						<span>Konversi</span>
					</button>
				)
			)}

			{compact ? (
				<button
					type="button"
					onClick={() => onEdit(ipo)}
					title="Edit IPO"
					className="rounded-lg p-1.5 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary"
				>
					<Edit3 className="h-3.5 w-3.5" />
				</button>
			) : (
				<button
					type="button"
					onClick={() => onEdit(ipo)}
					className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1 text-[11px] font-medium text-text-secondary hover:text-text-primary"
				>
					<Edit3 className="h-3 w-3" />
					<span>Edit</span>
				</button>
			)}
		</div>
	);
}
