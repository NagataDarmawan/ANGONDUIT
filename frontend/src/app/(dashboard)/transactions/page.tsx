"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import type { TransactionActionType } from "@/types/asset.type";
import type { TransactionItem } from "@/types/transaction.type";
import { useTransactions } from "@/hooks/useTransactions";
import { TRANSACTION_TYPE_FILTERS } from "@/constants/transaction.constant";
import { TransactionEditModal } from "@/components/transactions/TransactionEditModal";
import { TransactionListTable } from "@/components/transactions/TransactionListTable";
import { NotificationModal } from "@/components/ui/NotificationModal";

export default function TransactionsPage() {
	const {
		transactions,
		assets,
		isLoading,
		errorMessage,
		selectedType,
		setSelectedType,
		selectedAssetId,
		setSelectedAssetId,
		searchQuery,
		setSearchQuery,
		saveTransaction,
		deleteTransaction,
	} = useTransactions();

	const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
	const [dismissedError, setDismissedError] = useState<string | null>(null);

	const activeErrorMessage =
		errorMessage && errorMessage !== dismissedError ? errorMessage : null;

	const handleDelete = async (txId: string) => {
		if (editingTx?.id === txId) setEditingTx(null);
		await deleteTransaction(txId);
	};

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			<div>
				<h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
					Riwayat Transaksi & Mutasi
				</h1>
				<p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
					Buku besar seluruh mutasi beli, jual, dividen, dan penyesuaian.
					Gunakan tombol Edit atau Hapus pada baris untuk mengoreksi kesalahan
					pencatatan.
				</p>
			</div>

			<div className="space-y-4">
				<div className="flex flex-col gap-2 rounded-2xl border border-border-subtle bg-bg-surface p-3.5 sm:flex-row sm:items-center">
					<select
						value={selectedType}
						onChange={(e) =>
							setSelectedType(e.target.value as "ALL" | TransactionActionType)
						}
						className="rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none sm:w-44"
					>
						{TRANSACTION_TYPE_FILTERS.map((type) => (
							<option key={type} value={type}>
								{type === "ALL" ? "Semua Jenis" : type}
							</option>
						))}
					</select>

					<select
						value={selectedAssetId}
						onChange={(e) => setSelectedAssetId(e.target.value)}
						className="rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none sm:w-52"
					>
						<option value="ALL">Semua Aset</option>
						{assets.map((asset) => (
							<option key={asset.id} value={asset.id}>
								{asset.ticker} — {asset.platformName}
							</option>
						))}
					</select>

					<div className="relative min-w-0 flex-1">
						<Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Cari ticker / catatan..."
							className="w-full rounded-xl border border-border-strong bg-bg-elevated py-2 pr-3 pl-9 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
						/>
					</div>
				</div>

				{isLoading ? (
					<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
						Memuat riwayat transaksi dari MySQL...
					</div>
				) : (
					<TransactionListTable
						transactions={transactions}
						assets={assets}
						onEdit={(tx) => setEditingTx(tx)}
						onDelete={handleDelete}
					/>
				)}
			</div>

			<TransactionEditModal
				transaction={editingTx}
				assets={assets}
				onClose={() => setEditingTx(null)}
				onSubmit={saveTransaction}
			/>

			<NotificationModal
				isOpen={Boolean(activeErrorMessage)}
				type="error"
				title="Gagal Memuat Data"
				message={activeErrorMessage}
				onClose={() => {
					if (errorMessage) setDismissedError(errorMessage);
				}}
			/>
		</div>
	);
}
