"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { TransactionItem } from "@/types/transaction.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/utils/format-currency.util";
import { formatDateId } from "@/utils/format-date.util";

interface DividendListTableProps {
	dividends: TransactionItem[];
	onDelete: (tx: TransactionItem) => void;
}

export function DividendListTable({
	dividends,
	onDelete,
}: DividendListTableProps) {
	const { isHidden } = useHideBalance();

	const fmt = (val: number, curr: "IDR" | "USD", signed = false) =>
		formatCurrency(val, curr, { isHidden, signed, autoDecimals: true });

	if (dividends.length === 0) {
		return (
			<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
				Belum ada catatan dividen. Klik{" "}
				<span className="text-accent">+ Catat Dividen</span> untuk menambahkan.
			</div>
		);
	}

	return (
		<div className="overflow-x-auto rounded-2xl border border-border-subtle bg-bg-surface">
			<table className="w-full border-collapse text-left text-xs">
				<thead>
					<tr className="border-b border-border-subtle bg-bg-elevated/50 font-mono text-[11px] uppercase text-text-muted">
						<th className="px-4 py-3">Tanggal</th>
						<th className="px-4 py-3">Emiten</th>
						<th className="px-4 py-3">Platform</th>
						<th className="px-4 py-3 text-right">Bruto</th>
						<th className="px-4 py-3 text-right">Pajak/Fee</th>
						<th className="px-4 py-3 text-right">Bersih</th>
						<th className="px-4 py-3">Catatan</th>
						<th className="px-4 py-3 text-right">Aksi</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-border-subtle/60">
					{dividends.map((tx) => (
						<tr key={tx.id} className="hover:bg-bg-elevated/40">
							<td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-text-secondary">
								{formatDateId(tx.date)}
							</td>
							<td className="px-4 py-3">
								<div className="flex items-center gap-1.5">
									<Link
										href={`/assets/${tx.assetId}`}
										className="font-mono font-bold text-text-primary hover:text-accent"
									>
										{tx.asset.ticker}
									</Link>
									<Badge variant="profit">{tx.asset.currency}</Badge>
								</div>
								<p className="text-[11px] text-text-muted">{tx.asset.name}</p>
							</td>
							<td className="px-4 py-3 text-text-secondary">
								{tx.platform.name}
							</td>
							<td className="px-4 py-3 text-right font-mono tabular-nums text-text-secondary">
								{fmt(tx.price, tx.asset.currency)}
							</td>
							<td className="px-4 py-3 text-right font-mono tabular-nums text-text-muted">
								{fmt(tx.fee, tx.asset.currency)}
							</td>
							<td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-profit">
								{fmt(tx.totalAmount, tx.asset.currency, true)}
							</td>
							<td className="px-4 py-3 text-[11px] text-text-muted">
								{tx.notes || "-"}
							</td>
							<td className="px-4 py-3 text-right">
								<button
									type="button"
									onClick={() => onDelete(tx)}
									title="Hapus Dividen"
									className="rounded-lg p-1.5 text-text-muted hover:bg-loss-soft hover:text-loss"
								>
									<Trash2 className="h-3.5 w-3.5" />
								</button>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
