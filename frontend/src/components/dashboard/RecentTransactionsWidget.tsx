"use client";

import Link from "next/link";
import { ArrowLeftRight, ChevronRight } from "lucide-react";
import type { TransactionItem } from "@/types/transaction.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { formatCurrency } from "@/utils/format-currency.util";
import { formatDateId } from "@/utils/format-date.util";

interface RecentTransactionsWidgetProps {
	transactions: TransactionItem[];
}

const TYPE_STYLE: Record<string, { label: string; cls: string }> = {
	BELI: {
		label: "Beli",
		cls: "border-accent/40 bg-accent-soft text-accent",
	},
	JUAL: {
		label: "Jual",
		cls: "border-loss/40 bg-loss-soft text-loss",
	},
	DIVIDEN: {
		label: "Dividen",
		cls: "border-profit/40 bg-profit/10 text-profit",
	},
};

export function RecentTransactionsWidget({
	transactions,
}: RecentTransactionsWidgetProps) {
	const { isHidden } = useHideBalance();
	const recent = transactions.slice(0, 5);

	return (
		<div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
			<div className="mb-3 flex items-start justify-between">
				<div className="flex items-start gap-2.5">
					<ArrowLeftRight className="mt-0.5 h-4 w-4 text-accent" />
					<div>
						<h2 className="text-sm font-bold text-text-primary">
							Aktivitas Transaksi Terbaru
						</h2>
						<p className="mt-0.5 text-[11px] text-text-muted">
							Single Source of Truth seluruh perubahan kepemilikan & dividen
						</p>
					</div>
				</div>

				<Link
					href="/transactions"
					className="inline-flex items-center gap-0.5 text-xs font-semibold text-accent hover:text-accent-hover"
				>
					<span>Semua Transaksi</span>
					<ChevronRight className="h-3.5 w-3.5" />
				</Link>
			</div>

			{recent.length === 0 ? (
				<p className="py-8 text-center text-xs text-text-muted">
					Belum ada riwayat transaksi tercatat.
				</p>
			) : (
				<div className="overflow-x-auto">
					<table className="w-full border-collapse text-left text-xs">
						<thead>
							<tr className="border-b border-border-subtle font-mono text-[10px] uppercase text-text-muted">
								<th className="py-2.5 pr-2">Aset / Akun</th>
								<th className="px-2 py-2.5">Jenis</th>
								<th className="px-2 py-2.5">Platform</th>
								<th className="px-2 py-2.5">Tanggal</th>
								<th className="py-2.5 pl-2 text-right">Total</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-border-subtle/60">
							{recent.map((tx) => {
								const badge = TYPE_STYLE[tx.type] ?? {
									label: tx.type,
									cls: "border-border-strong bg-bg-elevated text-text-secondary",
								};
								const subText =
									tx.type === "DIVIDEN"
										? tx.notes || "Dividen"
										: `${tx.units.toLocaleString("id-ID")} unit`;

								return (
									<tr key={tx.id} className="hover:bg-bg-elevated/30">
										<td className="py-3 pr-2">
											<Link
												href={`/assets/${tx.assetId}`}
												className="font-mono font-bold text-text-primary hover:text-accent"
											>
												{tx.asset.ticker}
											</Link>
											<p className="text-[11px] text-text-muted">{subText}</p>
										</td>
										<td className="px-2 py-3">
											<span
												className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
											>
												{badge.label}
											</span>
										</td>
										<td className="px-2 py-3 text-text-secondary">
											{tx.platform.name}
										</td>
										<td className="px-2 py-3 whitespace-nowrap font-mono text-[11px] text-text-muted">
											{formatDateId(tx.date)}
										</td>
										<td className="py-3 pl-2 text-right font-mono font-bold tabular-nums text-text-primary">
											{formatCurrency(tx.totalAmount, tx.asset.currency, {
												isHidden,
											})}
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}
