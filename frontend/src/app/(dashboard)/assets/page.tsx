"use client";

import { useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import type { AssetItem } from "@/types/asset.type";
import { useAssets } from "@/hooks/useAssets";
import { PortfolioSummaryCards } from "@/components/assets/PortfolioSummaryCards";
import { AssetListTable } from "@/components/assets/AssetListTable";
import { AssetFormModal } from "@/components/assets/AssetFormModal";
import { NotificationModal } from "@/components/ui/NotificationModal";

interface SyncNotice {
	type: "success" | "error";
	title: string;
	message: string;
}

export default function AssetsPage() {
	const {
		assets,
		summary,
		currencySettings,
		categories,
		platforms,
		isLoading,
		isSyncing,
		errorMessage,
		searchQuery,
		setSearchQuery,
		selectedCategory,
		setSelectedCategory,
		addOrUpdateAsset,
		updateMarketPrice,
		syncMarketPrices,
	} = useAssets();

	const [assetModalOpen, setAssetModalOpen] = useState(false);
	const [editingAsset, setEditingAsset] = useState<AssetItem | null>(null);
	const [dismissedError, setDismissedError] = useState<string | null>(null);
	const [syncNotice, setSyncNotice] = useState<SyncNotice | null>(null);

	const activeErrorMessage =
		errorMessage && errorMessage !== dismissedError ? errorMessage : null;

	const openCreateAsset = () => {
		setEditingAsset(null);
		setAssetModalOpen(true);
	};

	const openEditAsset = (asset: AssetItem) => {
		setEditingAsset(asset);
		setAssetModalOpen(true);
	};

	const handleSyncPrices = async () => {
		try {
			const result = await syncMarketPrices();
			const failedInfo =
				result.failedTickers.length > 0
					? ` Gagal mengambil harga untuk: ${result.failedTickers.join(", ")}.`
					: "";
			const skippedInfo =
				result.skippedCount > 0
					? ` ${result.skippedCount} aset manual dilewati.`
					: "";

			setSyncNotice({
				type: "success",
				title: "Sinkronisasi Harga Selesai",
				message: `${result.updatedCount} aset berhasil diperbarui dari harga pasar terkini.${skippedInfo}${failedInfo}`,
			});
		} catch (err) {
			setSyncNotice({
				type: "error",
				title: "Gagal Sinkronisasi Harga",
				message:
					err instanceof Error
						? err.message
						: "Terjadi kesalahan saat mengambil harga pasar.",
			});
		}
	};

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
				<div>
					<h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
						Portofolio & Valuasi Aset
					</h1>
					<p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
						Klik ticker aset untuk membuka detail posisi serta mencatat
						transaksi Beli atau Jual.
					</p>
				</div>

				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						onClick={handleSyncPrices}
						disabled={isSyncing || isLoading}
						className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-bg-surface px-3.5 py-2.5 text-xs font-semibold text-text-primary transition hover:border-accent/60 disabled:cursor-not-allowed disabled:opacity-60"
					>
						<RefreshCw
							className={`h-3.5 w-3.5 text-accent ${isSyncing ? "animate-spin" : ""}`}
						/>
						<span>{isSyncing ? "Menyinkronkan..." : "Sync Harga"}</span>
					</button>
					<button
						type="button"
						onClick={openCreateAsset}
						className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-bg-base transition hover:bg-accent-hover"
					>
						<Plus className="h-4 w-4 stroke-[2.5]" />
						<span>Tambah Aset</span>
					</button>
				</div>
			</div>

			<PortfolioSummaryCards
				summary={summary}
				baseCurrency={currencySettings.baseCurrency}
				usdToIdrRate={currencySettings.usdToIdrRate}
			/>

			<div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-3.5 sm:flex-row sm:items-center">
				<div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
					<button
						type="button"
						onClick={() => setSelectedCategory("ALL")}
						className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
							selectedCategory === "ALL"
								? "bg-accent text-bg-base"
								: "bg-bg-elevated/70 text-text-secondary hover:text-text-primary"
						}`}
					>
						Semua
					</button>
					{categories.map((cat) => (
						<button
							key={cat.id}
							type="button"
							onClick={() => setSelectedCategory(cat.id)}
							className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
								selectedCategory === cat.id
									? "bg-accent text-bg-base"
									: "bg-bg-elevated/70 text-text-secondary hover:text-text-primary"
							}`}
						>
							{cat.name}
						</button>
					))}
				</div>

				<div className="relative w-full sm:w-64">
					<Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
					<input
						type="text"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Cari ticker, nama, platform..."
						className="w-full rounded-xl border border-border-strong bg-bg-elevated py-2 pr-3 pl-9 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
					/>
				</div>
			</div>

			{isLoading ? (
				<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
					Memuat data dari MySQL...
				</div>
			) : (
				<AssetListTable
					assets={assets}
					baseCurrency={currencySettings.baseCurrency}
					onUpdatePrice={updateMarketPrice}
					onEdit={openEditAsset}
				/>
			)}

			<AssetFormModal
				key={
					editingAsset
						? editingAsset.id
						: assetModalOpen
							? "create-asset"
							: "closed-asset"
				}
				isOpen={assetModalOpen}
				onClose={() => setAssetModalOpen(false)}
				onSubmit={addOrUpdateAsset}
				categories={categories}
				platforms={platforms}
				editingAsset={editingAsset}
			/>

			<NotificationModal
				isOpen={Boolean(activeErrorMessage)}
				type="error"
				title="Gagal Memuat Portofolio"
				message={activeErrorMessage}
				onClose={() => {
					if (errorMessage) setDismissedError(errorMessage);
				}}
			/>

			<NotificationModal
				isOpen={Boolean(syncNotice)}
				type={syncNotice?.type ?? "success"}
				title={syncNotice?.title ?? ""}
				message={syncNotice?.message ?? null}
				onClose={() => setSyncNotice(null)}
			/>
		</div>
	);
}
