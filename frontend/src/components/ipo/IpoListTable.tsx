"use client";

import { StickyNote } from "lucide-react";
import type { IpoTrackerItem } from "@/types/ipo.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { IPO_STATUS_LABELS } from "@/constants/ipo.constant";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/utils/format-currency.util";
import { formatDateId } from "@/utils/format-date.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";
import {
	getIpoRowViewModel,
	IPO_STATUS_VARIANT,
} from "@/components/ipo/ipo-table.helper";
import { IpoActionButtons } from "@/components/ipo/IpoActionButtons";

interface IpoListTableProps {
	ipos: IpoTrackerItem[];
	onConvert: (ipo: IpoTrackerItem) => void;
	onEdit: (ipo: IpoTrackerItem) => void;
}

function IpoNotesLine({ notes }: { notes: string | null }) {
	if (!notes) return null;
	return (
		<p
			title={notes}
			className="mt-1 flex items-center gap-1 truncate text-[11px] text-accent"
		>
			<StickyNote className="h-3 w-3 shrink-0" />
			<span className="truncate">{notes}</span>
		</p>
	);
}

function IpoPnlDisplay({
	pnl,
	isRealized,
	isHidden,
}: {
	pnl: number | null;
	isRealized: boolean;
	isHidden: boolean;
}) {
	if (pnl === null) {
		return <span className="font-mono text-text-muted">-</span>;
	}
	return (
		<div className="inline-flex flex-col items-end whitespace-nowrap">
			<span
				className={`font-mono font-semibold tabular-nums ${getPnlTextColor(
					pnl,
				)}`}
			>
				{formatCurrency(pnl, "IDR", { isHidden, signed: true })}
			</span>
			<span
				className={`text-[10px] ${
					isRealized ? "font-medium text-profit" : "text-text-muted"
				}`}
			>
				{isRealized ? "Realisasi" : "Potensi"}
			</span>
		</div>
	);
}

export function IpoListTable({ ipos, onConvert, onEdit }: IpoListTableProps) {
	const { isHidden } = useHideBalance();
	const fmtIdr = (val: number) => formatCurrency(val, "IDR", { isHidden });

	if (ipos.length === 0) {
		return (
			<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center">
				<p className="text-sm font-medium text-text-primary">
					Belum ada data e-IPO
				</p>
				<p className="mt-1 text-xs text-text-muted">
					Klik <span className="text-accent">+ Tambah Pantauan IPO</span> untuk
					mulai mencatat emiten.
				</p>
			</div>
		);
	}

	return (
		<div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
			{/* Mobile Card List (< lg) */}
			<div className="divide-y divide-border-subtle lg:hidden">
				{ipos.map((ipo) => {
					const view = getIpoRowViewModel(ipo);

					return (
						<div key={ipo.id} className="space-y-3 p-4">
							<div className="flex items-start justify-between gap-2">
								<div className="min-w-0">
									<div className="flex flex-wrap items-center gap-1.5">
										<span className="font-mono text-sm font-bold text-text-primary">
											{ipo.ticker}
										</span>
										<Badge variant={IPO_STATUS_VARIANT[ipo.status]}>
											{IPO_STATUS_LABELS[ipo.status]}
										</Badge>
										{ipo.platform && (
											<span className="text-[11px] text-text-muted">
												· {ipo.platform.name}
											</span>
										)}
									</div>
									<p className="mt-0.5 truncate text-xs text-text-secondary">
										{ipo.companyName}
									</p>
									<IpoNotesLine notes={ipo.notes} />
								</div>

								<div className="shrink-0 text-right">
									<p className="font-mono text-sm font-bold tabular-nums text-text-primary">
										{fmtIdr(ipo.realizedAmount)}
									</p>
									{view.offeringRange && (
										<p className="font-mono text-[10px] text-text-muted">
											Offer {view.offeringRange}
										</p>
									)}
									<p className="font-mono text-[11px] text-text-muted">
										Listing{" "}
										{ipo.listingDate ? formatDateId(ipo.listingDate) : "-"}
									</p>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-2 rounded-xl bg-bg-elevated/70 p-2.5 text-[11px]">
								<div>
									<span className="block text-text-muted">
										{view.hasFinal ? "Harga Final" : "Harga Tawar"}
									</span>
									<span className="font-mono font-medium tabular-nums text-text-primary">
										{fmtIdr(view.displayPrice)}
									</span>
									{view.hasDifferentOfferPrice && (
										<span className="block font-mono text-[10px] text-text-muted line-through">
											{fmtIdr(ipo.offerPrice)}
										</span>
									)}
								</div>
								<div>
									<span className="block text-text-muted">Pesan / Jatah</span>
									<span className="font-mono font-semibold tabular-nums text-accent">
										{ipo.orderedLots} / {ipo.allottedLots} lot
									</span>
								</div>
								<div className="text-right">
									<span className="block text-text-muted">
										{view.isRealized ? "Realisasi P/L" : "Potensi P/L"}
									</span>
									<IpoPnlDisplay
										pnl={view.pnlValue}
										isRealized={view.isRealized}
										isHidden={isHidden}
									/>
								</div>
							</div>

							<div className="flex justify-end">
								<IpoActionButtons
									ipo={ipo}
									onConvert={onConvert}
									onEdit={onEdit}
								/>
							</div>
						</div>
					);
				})}
			</div>

			{/* Desktop Table (>= lg) */}
			<div className="hidden overflow-x-auto lg:block">
				<table className="w-full border-collapse text-left">
					<thead>
						<tr className="border-b border-border-subtle bg-bg-elevated/50 font-mono text-[11px] uppercase tracking-wider text-text-muted whitespace-nowrap">
							<th className="px-3.5 py-3">Emiten</th>
							<th className="px-3.5 py-3">Status</th>
							<th className="px-3.5 py-3">Jadwal</th>
							<th className="px-3.5 py-3 text-right">Harga</th>
							<th className="px-3.5 py-3 text-right">Pesan / Jatah</th>
							<th className="px-3.5 py-3 text-right">Modal Jatah</th>
							<th className="px-3.5 py-3 text-right">P/L IPO</th>
							<th className="px-3.5 py-3 text-right">Aksi</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-border-subtle/60 text-xs">
						{ipos.map((ipo) => {
							const view = getIpoRowViewModel(ipo);

							return (
								<tr key={ipo.id} className="transition hover:bg-bg-elevated/40">
									<td className="max-w-[210px] px-3.5 py-3.5">
										<div className="flex items-center gap-1.5">
											<span className="font-mono text-sm font-bold text-text-primary">
												{ipo.ticker}
											</span>
											{ipo.platform && <Badge>{ipo.platform.name}</Badge>}
										</div>
										<p
											title={ipo.companyName}
											className="mt-0.5 truncate text-[11px] text-text-muted"
										>
											{ipo.companyName}
										</p>
										<IpoNotesLine notes={ipo.notes} />
									</td>

									<td className="px-3.5 py-3.5 whitespace-nowrap">
										<Badge variant={IPO_STATUS_VARIANT[ipo.status]}>
											{IPO_STATUS_LABELS[ipo.status]}
										</Badge>
									</td>

									<td className="px-3.5 py-3.5 font-mono text-[11px] whitespace-nowrap">
										{view.offeringRange && (
											<p className="text-text-muted">
												Offer:{" "}
												<span className="text-text-secondary">
													{view.offeringRange}
												</span>
											</p>
										)}
										<p className="text-text-secondary">
											Listing:{" "}
											<span>
												{ipo.listingDate ? formatDateId(ipo.listingDate) : "-"}
											</span>
										</p>
									</td>

									<td className="px-3.5 py-3.5 text-right font-mono tabular-nums whitespace-nowrap">
										<span className="font-medium text-text-primary">
											{fmtIdr(view.displayPrice)}
										</span>
										{view.hasDifferentOfferPrice && (
											<span className="block text-[10px] text-text-muted">
												Penawaran: {fmtIdr(ipo.offerPrice)}
											</span>
										)}
									</td>

									<td className="px-3.5 py-3.5 text-right font-mono tabular-nums whitespace-nowrap">
										<span className="text-text-secondary">
											{ipo.orderedLots}
										</span>
										<span className="mx-1 text-text-muted">/</span>
										<span className="font-bold text-accent">
											{ipo.allottedLots} lot
										</span>
									</td>

									<td className="px-3.5 py-3.5 text-right font-mono font-bold tabular-nums text-text-primary whitespace-nowrap">
										{fmtIdr(ipo.realizedAmount)}
									</td>

									<td className="px-3.5 py-3.5 text-right whitespace-nowrap">
										<IpoPnlDisplay
											pnl={view.pnlValue}
											isRealized={view.isRealized}
											isHidden={isHidden}
										/>
									</td>

									<td className="px-3.5 py-3.5 text-right whitespace-nowrap">
										<IpoActionButtons
											ipo={ipo}
											compact
											onConvert={onConvert}
											onEdit={onEdit}
										/>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</div>
	);
}
