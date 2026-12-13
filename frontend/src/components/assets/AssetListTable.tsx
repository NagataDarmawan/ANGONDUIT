"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Edit3, RefreshCw, X } from "lucide-react";
import type { AssetItem, AssetWithValuation } from "@/types/asset.type";
import { useHideBalance } from "@/hooks/useHideBalance";
import { Badge } from "@/components/ui/Badge";
import { MobileCardActionButtons } from "@/components/ui/MobileCardActionButtons";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";
import { formatAssetQuantity, isIdxStockAsset } from "@/utils/asset-unit.util";

interface AssetListTableProps {
	assets: AssetWithValuation[];
	baseCurrency: "IDR" | "USD";
	onUpdatePrice: (assetId: string, newPrice: number) => void;
	onEdit: (asset: AssetItem) => void;
}

export function AssetListTable({
	assets,
	baseCurrency,
	onUpdatePrice,
	onEdit,
}: AssetListTableProps) {
	const { isHidden } = useHideBalance();
	const [priceEditId, setPriceEditId] = useState<string | null>(null);
	const [priceDraft, setPriceDraft] = useState<string>("");

	const fmtUnitPrice = (val: number, curr: "IDR" | "USD") =>
		formatCurrency(val, curr, { isHidden, autoDecimals: true });

	const fmtTotalMoney = (val: number, curr: "IDR" | "USD", signed = false) =>
		formatCurrency(val, curr, { isHidden, signed });

	const startQuickPriceEdit = (asset: AssetWithValuation) => {
		setPriceEditId(asset.id);
		setPriceDraft(String(asset.currentPrice));
	};

	const commitQuickPriceEdit = (assetId: string) => {
		const parsed = Number(priceDraft.replace(",", "."));
		if (!Number.isNaN(parsed) && parsed >= 0) {
			onUpdatePrice(assetId, parsed);
		}
		setPriceEditId(null);
	};

	if (assets.length === 0) {
		return (
			<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center">
				<p className="text-sm font-medium text-text-primary">
					Belum ada aset pada tampilan ini
				</p>
				<p className="mt-1 text-xs text-text-muted">
					Klik <span className="font-semibold text-accent">+ Tambah Aset</span>{" "}
					untuk mendaftarkan instrumen baru atau ubah filter kategori.
				</p>
			</div>
		);
	}

	return (
		<div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
			{/* Mobile Card List (< lg) */}
			<div className="divide-y divide-border-subtle lg:hidden">
				{assets.map((asset) => {
					const isEditingThisPrice = priceEditId === asset.id;
					const isLot = isIdxStockAsset(asset.categoryName, asset.currency);

					return (
						<div key={asset.id} className="space-y-3 p-4">
							<div className="flex items-start justify-between gap-2">
								<div>
									<div className="flex flex-wrap items-center gap-2">
										<Link
											href={`/assets/${asset.id}`}
											className="font-mono text-sm font-bold text-text-primary transition hover:text-accent hover:underline"
										>
											{asset.ticker}
										</Link>
										<Badge variant="accent">{asset.categoryCode}</Badge>
										<span className="text-[11px] text-text-muted">
											· {asset.platformName}
										</span>
									</div>
									<p className="mt-0.5 text-xs text-text-secondary">
										{asset.name}
									</p>
								</div>

								<div className="text-right">
									<p className="font-mono text-sm font-bold tabular-nums text-text-primary">
										{fmtTotalMoney(asset.marketValueInBase, baseCurrency)}
									</p>
									<p
										className={`font-mono text-[11px] font-semibold tabular-nums ${getPnlTextColor(
											asset.unrealizedPnlInBase,
										)}`}
									>
										{isHidden
											? "•••%"
											: `${asset.unrealizedPnlInBase > 0 ? "+" : ""}${asset.unrealizedPnlPct.toFixed(
													2,
												)}%`}
									</p>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-2 rounded-xl bg-bg-elevated/70 p-2.5 text-[11px]">
								<div>
									<span className="block text-text-muted">
										{isLot ? "Lot" : "Unit"}
									</span>
									<span className="font-mono font-medium tabular-nums text-text-primary">
										{formatAssetQuantity(asset.totalUnits, { isLot, isHidden })}
									</span>
								</div>
								<div>
									<span className="block text-text-muted">Avg Beli</span>
									<span className="font-mono font-medium tabular-nums text-text-secondary">
										{fmtUnitPrice(asset.averagePrice, asset.currency)}
									</span>
								</div>
								<div>
									<span className="block text-text-muted">Harga Pasar</span>
									{isEditingThisPrice ? (
										<div className="mt-0.5 flex items-center gap-1">
											<input
												type="text"
												inputMode="decimal"
												value={priceDraft}
												onChange={(e) => setPriceDraft(e.target.value)}
												className="w-full rounded border border-accent bg-bg-surface px-1.5 py-0.5 font-mono text-xs text-text-primary focus:outline-none"
											/>
											<button
												type="button"
												onClick={() => commitQuickPriceEdit(asset.id)}
												className="text-profit"
											>
												<Check className="h-3.5 w-3.5" />
											</button>
										</div>
									) : (
										<button
											type="button"
											onClick={() => startQuickPriceEdit(asset)}
											className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-accent hover:underline"
										>
											<span>
												{fmtUnitPrice(asset.currentPrice, asset.currency)}
											</span>
											<RefreshCw className="h-2.5 w-2.5" />
										</button>
									)}
								</div>
							</div>

							<MobileCardActionButtons
								onEdit={() => onEdit(asset)}
								extraAction={
									<Link
										href={`/assets/${asset.id}`}
										className="inline-flex items-center gap-1 rounded-lg border border-accent/40 bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-accent"
									>
										<span>Detail & Beli/Jual</span>
									</Link>
								}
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
							<th className="px-4 py-3">Instrumen</th>
							<th className="px-4 py-3">Platform</th>
							<th className="px-4 py-3 text-right">Lot / Unit</th>
							<th className="px-4 py-3 text-right">Avg Beli</th>
							<th className="px-4 py-3 text-right">Harga Pasar</th>
							<th className="px-4 py-3 text-right">Nilai ({baseCurrency})</th>
							<th className="px-4 py-3 text-right">Unrealized P/L</th>
							<th className="px-4 py-3 text-right">Aksi</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-border-subtle/60 text-xs">
						{assets.map((asset) => {
							const isEditingThisPrice = priceEditId === asset.id;
							const isLot = isIdxStockAsset(asset.categoryName, asset.currency);

							return (
								<tr
									key={asset.id}
									className="transition hover:bg-bg-elevated/40"
								>
									<td className="px-4 py-3.5">
										<div className="flex items-center gap-2">
											<Link
												href={`/assets/${asset.id}`}
												title="Lihat rincian performa & beli/jual"
												className="font-mono text-sm font-bold text-text-primary transition hover:text-accent hover:underline"
											>
												{asset.ticker}
											</Link>
											<Badge variant="accent">{asset.categoryCode}</Badge>
										</div>
										<p className="mt-0.5 text-[11px] text-text-muted">
											{asset.name}
										</p>
									</td>

									<td className="px-4 py-3.5 text-text-secondary">
										{asset.platformName}
									</td>

									<td className="px-4 py-3.5 text-right font-mono tabular-nums text-text-primary">
										{formatAssetQuantity(asset.totalUnits, { isLot, isHidden })}
									</td>

									<td className="px-4 py-3.5 text-right font-mono tabular-nums text-text-secondary">
										{fmtUnitPrice(asset.averagePrice, asset.currency)}
									</td>

									<td className="px-4 py-3.5 text-right font-mono tabular-nums">
										{isEditingThisPrice ? (
											<div className="inline-flex items-center justify-end gap-1">
												<input
													type="text"
													inputMode="decimal"
													autoFocus
													value={priceDraft}
													onChange={(e) => setPriceDraft(e.target.value)}
													onKeyDown={(e) => {
														if (e.key === "Enter")
															commitQuickPriceEdit(asset.id);
														if (e.key === "Escape") setPriceEditId(null);
													}}
													className="w-28 rounded-lg border border-accent bg-bg-elevated px-2 py-1 text-right font-mono text-xs text-text-primary focus:outline-none"
												/>
												<button
													type="button"
													onClick={() => commitQuickPriceEdit(asset.id)}
													className="rounded p-1 text-profit hover:bg-profit/10"
													title="Simpan harga"
												>
													<Check className="h-3.5 w-3.5" />
												</button>
												<button
													type="button"
													onClick={() => setPriceEditId(null)}
													className="rounded p-1 text-text-muted hover:bg-bg-elevated"
													title="Batal"
												>
													<X className="h-3.5 w-3.5" />
												</button>
											</div>
										) : (
											<button
												type="button"
												onClick={() => startQuickPriceEdit(asset)}
												title="Klik untuk update harga pasar"
												className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-accent transition hover:bg-accent-soft"
											>
												<span>
													{fmtUnitPrice(asset.currentPrice, asset.currency)}
												</span>
												<RefreshCw className="h-3 w-3 opacity-75" />
											</button>
										)}
									</td>

									<td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-text-primary">
										{fmtTotalMoney(asset.marketValueInBase, baseCurrency)}
									</td>

									<td className="px-4 py-3.5 text-right font-mono tabular-nums">
										<div
											className={`font-semibold ${getPnlTextColor(
												asset.unrealizedPnlInBase,
											)}`}
										>
											{fmtTotalMoney(
												asset.unrealizedPnlInBase,
												baseCurrency,
												true,
											)}
										</div>
										<div
											className={`text-[11px] ${getPnlTextColor(
												asset.unrealizedPnlInBase,
											)}`}
										>
											{isHidden
												? "•••%"
												: `${asset.unrealizedPnlInBase > 0 ? "+" : ""}${asset.unrealizedPnlPct.toFixed(
														2,
													)}%`}
										</div>
									</td>

									<td className="px-4 py-3.5 text-right">
										<button
											type="button"
											onClick={() => onEdit(asset)}
											title="Edit info aset"
											className="rounded-lg p-1.5 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary"
										>
											<Edit3 className="h-3.5 w-3.5" />
										</button>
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
