"use client";

import type React from "react";
import { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import type { AssetDetail, TransactionActionType } from "@/types/asset.type";
import {
	getAssetDetailFromDb,
	updateAssetMarketPriceInDb,
} from "@/services/asset.service";
import { useHideBalance } from "@/hooks/useHideBalance";
import { formatCurrency } from "@/utils/format-currency.util";
import { formatDateId } from "@/utils/format-date.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";
import { formatAssetQuantity, isIdxStockAsset } from "@/utils/asset-unit.util";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { NotificationModal } from "@/components/ui/NotificationModal";
import {
	type AssetTradeMode,
	AssetTransactionModal,
} from "@/components/assets/AssetTransactionModal";

interface AssetDetailClientProps {
	params: Promise<{ id: string }>;
}

const TX_BADGE_VARIANT: Record<TransactionActionType, BadgeVariant> = {
	BELI: "profit",
	JUAL: "loss",
	DIVIDEN: "profit",
	DEPOSIT: "profit",
	PENARIKAN: "loss",
	PENYESUAIAN: "default",
};

export function AssetDetailClient({ params }: AssetDetailClientProps) {
	const { id: assetId } = use(params);
	const { isHidden } = useHideBalance();

	const [asset, setAsset] = useState<AssetDetail | null>(null);
	const [priceInput, setPriceInput] = useState("");
	const [isLoading, setIsLoading] = useState(true);
	const [savingPrice, setSavingPrice] = useState(false);
	const [errorModal, setErrorModal] = useState<string | null>(null);
	const [tradeModal, setTradeModal] = useState<{
		isOpen: boolean;
		type: AssetTradeMode;
	}>({ isOpen: false, type: "BELI" });

	const refreshDetail = useCallback(async () => {
		if (!assetId) return;
		const updated = await getAssetDetailFromDb(assetId);
		setAsset(updated);
		setPriceInput(String(updated.currentPrice));
	}, [assetId]);

	useEffect(() => {
		if (!assetId) return;
		let cancelled = false;

		async function fetchDetail() {
			try {
				const detail = await getAssetDetailFromDb(assetId);
				if (!cancelled) {
					setAsset(detail);
					setPriceInput(String(detail.currentPrice));
				}
			} catch (err) {
				if (!cancelled) {
					setErrorModal(
						err instanceof Error ? err.message : "Gagal memuat detail aset",
					);
				}
			} finally {
				if (!cancelled) setIsLoading(false);
			}
		}

		fetchDetail();
		return () => {
			cancelled = true;
		};
	}, [assetId]);

	const handleUpdatePrice = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!asset) return;
		const parsed = Number(priceInput.trim().replace(",", "."));
		if (Number.isNaN(parsed) || parsed < 0) {
			setErrorModal("Harga pasar tidak valid");
			return;
		}

		setSavingPrice(true);
		try {
			await updateAssetMarketPriceInDb(asset.id, parsed);
			await refreshDetail();
		} catch (err) {
			setErrorModal(
				err instanceof Error ? err.message : "Gagal memperbarui harga pasar",
			);
		} finally {
			setSavingPrice(false);
		}
	};

	const fmtMoney = (val: number, curr: "IDR" | "USD", signed = false) =>
		formatCurrency(val, curr, { isHidden, signed, autoDecimals: true });

	const isLot = asset
		? isIdxStockAsset(asset.categoryName, asset.currency)
		: false;

	const fmtQuantity = (val: number) =>
		formatAssetQuantity(val, { isLot, isHidden });

	const returnPct =
		asset && asset.totalCapital > 0
			? (asset.unrealizedPnl / asset.totalCapital) * 100
			: 0;

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			{isLoading ? (
				<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
					Memuat rincian aset dari MySQL...
				</div>
			) : !asset ? (
				<div className="space-y-4">
					<Link
						href="/assets"
						className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary"
					>
						<ArrowLeft className="h-3.5 w-3.5" />
						<span>Kembali ke Portofolio</span>
					</Link>
					<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
						Data instrumen tidak ditemukan.
					</div>
				</div>
			) : (
				<>
					<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
						<div className="space-y-1">
							<Link
								href="/assets"
								className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted transition hover:text-text-primary"
							>
								<ArrowLeft className="h-3.5 w-3.5" />
								<span>Kembali ke Portofolio</span>
							</Link>
							<div className="flex flex-wrap items-center gap-2">
								<h1 className="font-mono text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
									{asset.ticker}
								</h1>
								<Badge>{asset.categoryName}</Badge>
								<Badge>{asset.platformName}</Badge>
								<Badge variant="accent">{asset.currency}</Badge>
							</div>
							<p className="text-xs text-text-secondary">{asset.name}</p>
						</div>

						<div className="flex items-center gap-2">
							<button
								type="button"
								onClick={() => setTradeModal({ isOpen: true, type: "BELI" })}
								className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-profit/40 bg-profit/15 px-4 py-2.5 text-xs font-semibold text-profit transition hover:bg-profit hover:text-white"
							>
								<ArrowDownLeft className="h-3.5 w-3.5 stroke-[2.5]" />
								<span>Beli</span>
							</button>

							<button
								type="button"
								disabled={asset.totalUnits <= 0}
								onClick={() => setTradeModal({ isOpen: true, type: "JUAL" })}
								title={
									asset.totalUnits <= 0
										? `Tidak ada ${isLot ? "lot" : "unit"} tersedia untuk dijual`
										: `Jual sebagian atau seluruh ${isLot ? "lot" : "unit"}`
								}
								className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-loss/40 bg-loss/15 px-4 py-2.5 text-xs font-semibold text-loss transition hover:bg-loss hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
							>
								<ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
								<span>Jual</span>
							</button>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
						<StatCard
							label="Nilai Pasar Saat Ini"
							value={fmtMoney(asset.marketValue, asset.currency)}
							sublabel={`${fmtQuantity(asset.totalUnits)} · Avg ${fmtMoney(
								asset.averagePrice,
								asset.currency,
							)}`}
						/>

						<StatCard
							label="Total Modal Pokok"
							value={fmtMoney(asset.totalCapital, asset.currency)}
							sublabel="Basis biaya dari riwayat beli"
						/>

						<StatCard
							label="Unrealized P/L"
							value={fmtMoney(asset.unrealizedPnl, asset.currency, true)}
							valueClassName={getPnlTextColor(asset.unrealizedPnl)}
							sublabel={
								isHidden
									? "••••"
									: `${returnPct > 0 ? "+" : ""}${returnPct.toFixed(2)}%`
							}
							sublabelClassName={`font-semibold tabular-nums ${getPnlTextColor(
								returnPct,
							)}`}
						/>

						<StatCard
							label="Realized P/L & Dividen"
							value={fmtMoney(asset.realizedPnl, asset.currency, true)}
							valueClassName={getPnlTextColor(asset.realizedPnl)}
							sublabel="Akumulasi jual & dividen bersih"
						/>
					</div>

					<form
						onSubmit={handleUpdatePrice}
						className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-4 sm:flex-row sm:items-center"
					>
						<div>
							<p className="text-xs font-semibold text-text-primary">
								Pembaruan Harga Pasar / NAB Terkini
							</p>
							<p className="text-[11px] text-text-muted">
								Terakhir diperbarui:{" "}
								{asset.priceUpdatedAt
									? formatDateId(asset.priceUpdatedAt)
									: "-"}
							</p>
						</div>

						<div className="flex items-center gap-2">
							<input
								type="text"
								inputMode="decimal"
								value={priceInput}
								onChange={(e) => setPriceInput(e.target.value)}
								className="w-40 rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 font-mono text-xs tabular-nums text-text-primary focus:border-accent focus:outline-none"
							/>
							<button
								type="submit"
								disabled={savingPrice}
								className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:opacity-60"
							>
								<Check className="h-3.5 w-3.5 stroke-[2.5]" />
								<span>{savingPrice ? "Menyimpan..." : "Simpan Harga"}</span>
							</button>
						</div>
					</form>

					<div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
						<div className="border-b border-border-subtle px-4 py-3.5">
							<h2 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
								Riwayat Mutasi {asset.ticker} ({asset.transactions.length})
							</h2>
						</div>

						{asset.transactions.length === 0 ? (
							<div className="p-8 text-center text-xs text-text-muted">
								Belum ada riwayat transaksi untuk instrumen ini.
							</div>
						) : (
							<div className="overflow-x-auto">
								<table className="w-full border-collapse text-left">
									<thead>
										<tr className="border-b border-border-subtle bg-bg-elevated/50 font-mono text-[11px] uppercase tracking-wider text-text-muted">
											<th className="px-4 py-3">Tanggal</th>
											<th className="px-4 py-3">Tipe</th>
											<th className="px-4 py-3 text-right">
												{isLot ? "Lot" : "Unit"}
											</th>
											<th className="px-4 py-3 text-right">Harga / NAB</th>
											<th className="px-4 py-3 text-right">Fee</th>
											<th className="px-4 py-3 text-right">Total Nominal</th>
											<th className="px-4 py-3">Catatan</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-border-subtle/60 text-xs">
										{asset.transactions.map((tx) => (
											<tr key={tx.id} className="hover:bg-bg-elevated/40">
												<td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-text-secondary">
													{formatDateId(tx.date)}
												</td>
												<td className="px-4 py-3">
													<Badge variant={TX_BADGE_VARIANT[tx.type]}>
														{tx.type}
													</Badge>
												</td>
												<td className="px-4 py-3 text-right font-mono tabular-nums text-text-primary">
													{fmtQuantity(tx.units)}
												</td>
												<td className="px-4 py-3 text-right font-mono tabular-nums text-text-secondary">
													{fmtMoney(tx.price, asset.currency)}
												</td>
												<td className="px-4 py-3 text-right font-mono tabular-nums text-text-muted">
													{fmtMoney(tx.fee, asset.currency)}
												</td>
												<td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-text-primary">
													{fmtMoney(tx.totalAmount, asset.currency)}
												</td>
												<td className="px-4 py-3 text-[11px] text-text-muted">
													{tx.notes || "-"}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</div>

					<AssetTransactionModal
						key={`${tradeModal.type}-${asset.id}`}
						isOpen={tradeModal.isOpen}
						asset={asset}
						initialType={tradeModal.type}
						onClose={() =>
							setTradeModal((prev) => ({ ...prev, isOpen: false }))
						}
						onSuccess={refreshDetail}
					/>
				</>
			)}

			<NotificationModal
				isOpen={Boolean(errorModal)}
				type="error"
				title="Gagal Memproses"
				message={errorModal}
				onClose={() => setErrorModal(null)}
			/>
		</div>
	);
}
