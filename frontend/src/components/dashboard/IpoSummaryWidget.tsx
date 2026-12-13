"use client";

import Link from "next/link";
import { ChevronRight, Rocket } from "lucide-react";
import type { IpoTrackerItem, IpoTrackingStatus } from "@/types/ipo.type";

interface IpoSummaryWidgetProps {
	orders: IpoTrackerItem[];
}

const STATUS_BADGE: Record<IpoTrackingStatus, { label: string; cls: string }> =
	{
		DIPANTAU: {
			label: "Dipantau",
			cls: "border-border-strong bg-bg-elevated text-text-secondary",
		},
		MASA_PENAWARAN: {
			label: "Masa Penawaran",
			cls: "border-accent/30 bg-accent-soft text-accent",
		},
		SUDAH_PESAN: {
			label: "Sudah Pesan",
			cls: "border-accent/30 bg-accent-soft text-accent",
		},
		MENDAPAT_PENJATAHAN: {
			label: "Mendapat Penjatahan",
			cls: "border-profit/30 bg-profit/10 text-profit",
		},
		TIDAK_MENDAPAT: {
			label: "Tidak Mendapat",
			cls: "border-loss/30 bg-loss-soft text-loss",
		},
		LISTING: {
			label: "Listing",
			cls: "border-profit/30 bg-profit/10 text-profit",
		},
		SELESAI: {
			label: "Selesai",
			cls: "border-border-subtle bg-bg-elevated text-text-muted",
		},
	};

export function IpoSummaryWidget({ orders }: IpoSummaryWidgetProps) {
	const counts = {
		dipantau: orders.filter((o) => o.status === "DIPANTAU").length,
		diikuti: orders.filter((o) =>
			["MASA_PENAWARAN", "SUDAH_PESAN"].includes(o.status),
		).length,
		penjatahan: orders.filter((o) => o.status === "MENDAPAT_PENJATAHAN").length,
		selesai: orders.filter((o) =>
			["LISTING", "SELESAI", "TIDAK_MENDAPAT"].includes(o.status),
		).length,
	};

	const activeList = orders
		.filter((o) => !["SELESAI", "TIDAK_MENDAPAT"].includes(o.status))
		.slice(0, 3);

	return (
		<div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
			<div className="flex items-start justify-between">
				<div className="flex items-start gap-2.5">
					<Rocket className="mt-0.5 h-4 w-4 text-accent" />
					<div>
						<h2 className="text-sm font-bold text-text-primary">
							Ringkasan Aktivitas IPO
						</h2>
						<p className="mt-0.5 text-[11px] text-text-muted">
							Pemantauan penawaran perdana & status penjatahan
						</p>
					</div>
				</div>

				<Link
					href="/ipo"
					className="inline-flex items-center gap-0.5 text-xs font-semibold text-accent hover:text-accent-hover"
				>
					<span>IPO Tracker</span>
					<ChevronRight className="h-3.5 w-3.5" />
				</Link>
			</div>

			{/* 4 Kartu Hitungan Status */}
			<div className="mt-4 grid grid-cols-4 gap-2.5">
				<div className="rounded-xl border border-border-subtle bg-bg-elevated/40 py-3 text-center">
					<p className="font-mono text-base font-bold text-text-primary">
						{counts.dipantau}
					</p>
					<p className="mt-0.5 text-[11px] text-text-muted">Dipantau</p>
				</div>
				<div className="rounded-xl border border-border-subtle bg-bg-elevated/40 py-3 text-center">
					<p className="font-mono text-base font-bold text-accent">
						{counts.diikuti}
					</p>
					<p className="mt-0.5 text-[11px] text-text-muted">Diikuti</p>
				</div>
				<div className="rounded-xl border border-border-subtle bg-bg-elevated/40 py-3 text-center">
					<p className="font-mono text-base font-bold text-profit">
						{counts.penjatahan}
					</p>
					<p className="mt-0.5 text-[11px] text-text-muted">Penjatahan</p>
				</div>
				<div className="rounded-xl border border-border-subtle bg-bg-elevated/40 py-3 text-center">
					<p className="font-mono text-base font-bold text-text-secondary">
						{counts.selesai}
					</p>
					<p className="mt-0.5 text-[11px] text-text-muted">Selesai</p>
				</div>
			</div>

			{/* Daftar Emiten IPO Aktif */}
			{activeList.length === 0 ? (
				<p className="mt-4 rounded-xl border border-border-subtle/70 py-6 text-center text-xs text-text-muted">
					Belum ada pesanan e-IPO aktif saat ini.
				</p>
			) : (
				<div className="mt-3.5 space-y-2.5">
					{activeList.map((ipo) => {
						const st = STATUS_BADGE[ipo.status];
						return (
							<div
								key={ipo.id}
								className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-elevated/30 px-3.5 py-2.5"
							>
								<div className="min-w-0">
									<div className="flex items-center gap-2">
										<span className="font-mono text-xs font-bold text-text-primary">
											{ipo.ticker}
										</span>
										<span className="font-mono text-[11px] text-text-muted">
											Rp {ipo.offerPrice.toLocaleString("id-ID")} ·{" "}
											{ipo.orderedLots} Lot
										</span>
									</div>
									<p className="truncate text-[11px] text-text-muted">
										{ipo.companyName}
									</p>
								</div>

								<div className="text-right">
									<span
										className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold ${st.cls}`}
									>
										{st.label}
									</span>
									{ipo.allottedLots > 0 && (
										<p className="mt-1 font-mono text-[10px] text-text-muted">
											Dapat: {ipo.allottedLots} Lot
										</p>
									)}
								</div>
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
