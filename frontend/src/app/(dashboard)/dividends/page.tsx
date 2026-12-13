"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import type { AssetItem } from "@/types/asset.type";
import type { TransactionItem } from "@/types/transaction.type";
import { getAssetsFromDb } from "@/services/asset.service";
import {
	createTransactionInDb,
	deleteTransactionInDb,
	getTransactionsFromDb,
	type UpsertTransactionInput,
} from "@/services/transaction.service";
import { getCurrencySettings } from "@/services/settings.service";
import { useHideBalance } from "@/hooks/useHideBalance";
import { formatCurrency } from "@/utils/format-currency.util";
import { DividendListTable } from "@/components/dividends/DividensListTable";
import { DividendFormModal } from "@/components/dividends/DividensFormModal";
import { StatCard } from "@/components/ui/StatCard";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { NotificationModal } from "@/components/ui/NotificationModal";

export default function DividendsPage() {
	const { isHidden } = useHideBalance();
	const [dividends, setDividends] = useState<TransactionItem[]>([]);
	const [assets, setAssets] = useState<AssetItem[]>([]);
	const [usdRate, setUsdRate] = useState(16000);
	const [isLoading, setIsLoading] = useState(true);

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedYear, setSelectedYear] = useState("ALL");
	const [formOpen, setFormOpen] = useState(false);
	const [defaultModalDate, setDefaultModalDate] = useState("");
	const [deletingTx, setDeletingTx] = useState<TransactionItem | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [errorModal, setErrorModal] = useState<string | null>(null);

	const loadData = async () => {
		const [allTx, assetList, settings] = await Promise.all([
			getTransactionsFromDb(),
			getAssetsFromDb(),
			getCurrencySettings(),
		]);
		setDividends(allTx.filter((t) => t.type === "DIVIDEN"));
		setAssets(assetList);
		setUsdRate(settings.usdToIdrRate || 16000);
	};

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		loadData()
			.catch((err) =>
				setErrorModal(
					err instanceof Error ? err.message : "Gagal memuat data dividen",
				),
			)
			.finally(() => setIsLoading(false));
	}, []);

	const handleCreate = async (payload: UpsertTransactionInput) => {
		await createTransactionInDb(payload);
		await loadData();
	};

	const handleDelete = async () => {
		if (!deletingTx) return;
		setIsDeleting(true);
		try {
			await deleteTransactionInDb(deletingTx.id);
			setDeletingTx(null);
			await loadData();
		} catch (err) {
			setDeletingTx(null);
			setErrorModal(
				err instanceof Error ? err.message : "Gagal menghapus dividen",
			);
		} finally {
			setIsDeleting(false);
		}
	};

	const years = Array.from(
		new Set(dividends.map((t) => t.date.slice(0, 4)).filter(Boolean)),
	).sort((a, b) => b.localeCompare(a));

	const q = searchQuery.trim().toLowerCase();
	const filtered = dividends.filter(
		(tx) =>
			(selectedYear === "ALL" || tx.date.startsWith(selectedYear)) &&
			(!q ||
				tx.asset.ticker.toLowerCase().includes(q) ||
				tx.asset.name.toLowerCase().includes(q) ||
				tx.platform.name.toLowerCase().includes(q) ||
				(tx.notes ?? "").toLowerCase().includes(q)),
	);

	const assetMap = new Map(assets.map((a) => [a.id, a]));
	const grouped = new Map<
		string,
		{
			assetId: string;
			ticker: string;
			name: string;
			count: number;
			totalNative: number;
			totalIdr: number;
			yoc: number | null;
		}
	>();

	for (const tx of filtered) {
		const rate = tx.asset.currency === "USD" ? usdRate : 1;
		const item = grouped.get(tx.assetId) ?? {
			assetId: tx.assetId,
			ticker: tx.asset.ticker,
			name: tx.asset.name,
			count: 0,
			totalNative: 0,
			totalIdr: 0,
			yoc: null,
		};
		item.count += 1;
		item.totalNative += tx.totalAmount;
		item.totalIdr += tx.totalAmount * rate;
		const cap = assetMap.get(tx.assetId)?.totalCapital ?? 0;
		item.yoc = cap > 0 ? (item.totalNative / cap) * 100 : null;
		grouped.set(tx.assetId, item);
	}

	const emitters = Array.from(grouped.values()).sort(
		(a, b) => b.totalIdr - a.totalIdr,
	);
	const totalIdr = emitters.reduce((s, e) => s + e.totalIdr, 0);
	const fmtIdr = (val: number) => formatCurrency(val, "IDR", { isHidden });

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
				<div>
					<h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
						Rekap & Arus Kas Dividen
					</h1>
					<p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
						Akumulasi penerimaan dividen bersih dan Yield on Cost (YoC).
					</p>
				</div>

				<button
					type="button"
					onClick={() => {
						setDefaultModalDate(new Date().toISOString().slice(0, 10));
						setFormOpen(true);
					}}
					className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-bg-base hover:bg-accent-hover"
				>
					<Plus className="h-4 w-4 stroke-[2.5]" />
					<span>Catat Dividen</span>
				</button>
			</div>

			<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
				<StatCard
					label="Total Dividen Bersih"
					value={fmtIdr(totalIdr)}
					valueClassName="text-profit"
					sublabel={
						selectedYear === "ALL" ? "Semua periode" : `Tahun ${selectedYear}`
					}
				/>

				<StatCard
					label="Frekuensi & Emiten"
					value={`${filtered.length}x · ${emitters.length} emiten`}
					sublabel={`Rata-rata ${fmtIdr(
						filtered.length ? totalIdr / filtered.length : 0,
					)} / cair`}
				/>

				<StatCard
					label="Kontributor Terbesar"
					value={emitters[0]?.ticker ?? "-"}
					valueClassName="text-accent"
					sublabel={
						emitters[0]
							? `${fmtIdr(emitters[0].totalIdr)}${
									emitters[0].yoc !== null
										? ` · YoC ${emitters[0].yoc.toFixed(2)}%`
										: ""
								}`
							: "Belum ada data"
					}
				/>
			</div>

			{emitters.length > 0 && (
				<div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-border-subtle bg-bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3">
					{emitters.map((item) => (
						<Link
							key={item.assetId}
							href={`/assets/${item.assetId}`}
							className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-elevated/50 px-3.5 py-2.5 hover:border-accent/50"
						>
							<div className="min-w-0">
								<span className="font-mono text-xs font-bold text-text-primary">
									{item.ticker}
								</span>
								<span className="ml-1.5 rounded bg-bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
									{item.count}x
								</span>
								<p className="truncate text-[11px] text-text-muted">
									{item.name}
								</p>
							</div>
							<div className="text-right font-mono">
								<p className="text-xs font-bold tabular-nums text-profit">
									{fmtIdr(item.totalIdr)}
								</p>
								{item.yoc !== null && (
									<p className="text-[10px] text-text-muted">
										YoC {item.yoc.toFixed(2)}%
									</p>
								)}
							</div>
						</Link>
					))}
				</div>
			)}

			<div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-3.5 sm:flex-row sm:items-center">
				<div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
					{["ALL", ...years].map((yr) => (
						<button
							key={yr}
							type="button"
							onClick={() => setSelectedYear(yr)}
							className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold whitespace-nowrap ${
								selectedYear === yr
									? "bg-accent text-bg-base"
									: "bg-bg-elevated/70 text-text-secondary hover:text-text-primary"
							}`}
						>
							{yr === "ALL" ? "Semua Tahun" : yr}
						</button>
					))}
				</div>

				<div className="relative w-full sm:w-64">
					<Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
					<input
						type="text"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Cari ticker, platform, catatan..."
						className="w-full rounded-xl border border-border-strong bg-bg-elevated py-2 pr-3 pl-9 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
					/>
				</div>
			</div>

			{isLoading ? (
				<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
					Memuat riwayat dividen...
				</div>
			) : (
				<DividendListTable dividends={filtered} onDelete={setDeletingTx} />
			)}

			<DividendFormModal
				key={formOpen ? `open-${defaultModalDate}` : "closed-dividend-modal"}
				isOpen={formOpen}
				defaultDate={defaultModalDate}
				onClose={() => setFormOpen(false)}
				assets={assets}
				onSubmit={handleCreate}
			/>

			<ConfirmModal
				isOpen={Boolean(deletingTx)}
				title="Hapus Catatan Dividen"
				message={
					deletingTx
						? `Hapus catatan dividen ${deletingTx.asset.ticker} senilai ${deletingTx.totalAmount.toLocaleString("id-ID")} ${deletingTx.asset.currency}?`
						: ""
				}
				isLoading={isDeleting}
				onConfirm={handleDelete}
				onCancel={() => setDeletingTx(null)}
			/>

			<NotificationModal
				isOpen={Boolean(errorModal)}
				type="error"
				title="Operasi Dividen Gagal"
				message={errorModal}
				onClose={() => setErrorModal(null)}
			/>
		</div>
	);
}
