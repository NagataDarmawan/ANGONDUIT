"use client";

import { useMemo } from "react";
import { Edit3, Trash2 } from "lucide-react";
import type { AssetItem, TransactionActionType } from "@/types/asset.type";
import type { TransactionItem } from "@/types/transaction.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { MobileCardActionButtons } from "@/components/ui/MobileCardActionButtons";
import { formatCurrency } from "@/utils/format-currency.util";
import { formatDateId } from "@/utils/format-date.util";
import { formatAssetQuantity, isIdxStockAsset } from "@/utils/asset-unit.util";

interface TransactionListTableProps {
	transactions: TransactionItem[];
	assets?: AssetItem[];
	onEdit: (tx: TransactionItem) => void;
	onDelete: (txId: string) => void;
}

const TX_BADGE_VARIANT: Record<TransactionActionType, BadgeVariant> = {
	BELI: "profit",
	JUAL: "loss",
	DIVIDEN: "profit",
	DEPOSIT: "profit",
	PENARIKAN: "loss",
	PENYESUAIAN: "default",
};

export function TransactionListTable({
	transactions,
	assets = [],
	onEdit,
	onDelete,
}: TransactionListTableProps) {
	const { isHidden } = useHideBalance();

	const idxAssetIds = useMemo(() => {
		const ids = new Set<string>();
		for (const a of assets) {
			if (isIdxStockAsset(a.categoryName, a.currency)) {
				ids.add(a.id);
			}
		}
		return ids;
	}, [assets]);

	const fmtMoney = (val: number, curr: "IDR" | "USD") =>
		formatCurrency(val, curr, { isHidden, autoDecimals: true });

	if (transactions.length === 0) {
		return (
			<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center">
				<p className="text-sm font-medium text-text-primary">
					Belum ada riwayat transaksi
				</p>
				<p className="mt-1 text-xs text-text-muted">
					Belum ada mutasi transaksi yang sesuai dengan filter saat ini.
				</p>
			</div>
		);
	}

	return (
		<div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
			{/* Mobile Card List (< lg) */}
			<div className="divide-y divide-border-subtle lg:hidden">
				{transactions.map((tx) => {
					const isLot = idxAssetIds.has(tx.assetId);

					return (
						<div key={tx.id} className="space-y-3 p-4">
							<div className="flex items-start justify-between gap-2">
								<div>
									<div className="flex items-center gap-2">
										<Badge variant={TX_BADGE_VARIANT[tx.type]}>{tx.type}</Badge>
										<span className="font-mono text-sm font-bold text-text-primary">
											{tx.asset.ticker}
										</span>
										<span className="text-[11px] text-text-muted">
											· {tx.platform.name}
										</span>
									</div>
									<p className="mt-0.5 text-[11px] text-text-muted">
										{formatDateId(tx.date)}
										{tx.notes ? ` · ${tx.notes}` : ""}
									</p>
								</div>

								<p className="text-right font-mono text-sm font-bold tabular-nums text-text-primary">
									{fmtMoney(tx.totalAmount, tx.asset.currency)}
								</p>
							</div>

							<div className="grid grid-cols-3 gap-2 rounded-xl bg-bg-elevated/70 p-2.5 text-[11px]">
								<div>
									<span className="block text-text-muted">
										{isLot ? "Lot" : "Unit"}
									</span>
									<span className="font-mono font-medium tabular-nums text-text-primary">
										{formatAssetQuantity(tx.units, { isLot, isHidden })}
									</span>
								</div>
								<div>
									<span className="block text-text-muted">Harga / NAB</span>
									<span className="font-mono font-medium tabular-nums text-text-secondary">
										{fmtMoney(tx.price, tx.asset.currency)}
									</span>
								</div>
								<div>
									<span className="block text-text-muted">Fee</span>
									<span className="font-mono font-medium tabular-nums text-text-secondary">
										{fmtMoney(tx.fee, tx.asset.currency)}
									</span>
								</div>
							</div>

							<MobileCardActionButtons
								onEdit={() => onEdit(tx)}
								onDelete={() => onDelete(tx.id)}
							/>
						</div>
					);
				})}
			</div>

			{/* Desktop Table (>= lg) */}
			<div className="hidden overflow-x-auto lg:block">
				<table className="w-full border-collapse text-left">
					<thead>
						<tr className="border-b border-border-subtle bg-bg-elevated/50 font-mono text-[11px] uppercase tracking-wider text-text-muted">
							<th className="px-4 py-3">Tanggal</th>
							<th className="px-4 py-3">Tipe</th>
							<th className="px-4 py-3">Instrumen</th>
							<th className="px-4 py-3 text-right">Lot / Unit</th>
							<th className="px-4 py-3 text-right">Harga / NAB</th>
							<th className="px-4 py-3 text-right">Fee</th>
							<th className="px-4 py-3 text-right">Total Nominal</th>
							<th className="px-4 py-3 text-right">Aksi</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-border-subtle/60 text-xs">
						{transactions.map((tx) => {
							const isLot = idxAssetIds.has(tx.assetId);

							return (
								<tr key={tx.id} className="transition hover:bg-bg-elevated/40">
									<td className="px-4 py-3.5 whitespace-nowrap font-mono text-[11px] text-text-secondary">
										{formatDateId(tx.date)}
									</td>

									<td className="px-4 py-3.5">
										<Badge variant={TX_BADGE_VARIANT[tx.type]}>{tx.type}</Badge>
									</td>

									<td className="px-4 py-3.5">
										<div className="flex items-center gap-1.5">
											<span className="font-mono font-bold text-text-primary">
												{tx.asset.ticker}
											</span>
											<span className="text-[11px] text-text-muted">
												· {tx.platform.name}
											</span>
										</div>
										{tx.notes && (
											<p className="mt-0.5 max-w-xs truncate text-[11px] text-text-muted">
												{tx.notes}
											</p>
										)}
									</td>

									<td className="px-4 py-3.5 text-right font-mono tabular-nums text-text-primary">
										{formatAssetQuantity(tx.units, { isLot, isHidden })}
									</td>

									<td className="px-4 py-3.5 text-right font-mono tabular-nums text-text-secondary">
										{fmtMoney(tx.price, tx.asset.currency)}
									</td>

									<td className="px-4 py-3.5 text-right font-mono tabular-nums text-text-muted">
										{fmtMoney(tx.fee, tx.asset.currency)}
									</td>

									<td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-text-primary">
										{fmtMoney(tx.totalAmount, tx.asset.currency)}
									</td>

									<td className="px-4 py-3.5 text-right">
										<div className="inline-flex items-center gap-1">
											<button
												type="button"
												onClick={() => onEdit(tx)}
												title="Edit transaksi"
												className="rounded-lg p-1.5 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary"
											>
												<Edit3 className="h-3.5 w-3.5" />
											</button>
											<button
												type="button"
												onClick={() => onDelete(tx.id)}
												title="Hapus transaksi"
												className="rounded-lg p-1.5 text-text-muted transition hover:bg-loss-soft hover:text-loss"
											>
												<Trash2 className="h-3.5 w-3.5" />
											</button>
										</div>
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
