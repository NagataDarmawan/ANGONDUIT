"use client";

import React from "react";
import { RefreshCw, Save, Coins } from "lucide-react";
import type { CurrencySettingsValues } from "@/types/settings.type";
import { fetchMarketTickers } from "@/services/market.service";

interface CurrencySettingsCardProps {
	values: CurrencySettingsValues;
	onChange: React.Dispatch<React.SetStateAction<CurrencySettingsValues>>;
	onSubmit: (e: React.FormEvent) => void;
	isSaving: boolean;
}

export function CurrencySettingsCard({
	values,
	onChange,
	onSubmit,
	isSaving,
}: CurrencySettingsCardProps) {
	const [isSyncing, setIsSyncing] = React.useState(false);

	const handleSyncLiveRate = async () => {
		setIsSyncing(true);
		try {
			const items = await fetchMarketTickers();
			const usdItem = items.find((item) => item.symbol === "USD/IDR");
			if (usdItem) {
				const numeric = Number(
					usdItem.price.replace(/\./g, "").replace(",", "."),
				);
				if (!Number.isNaN(numeric) && numeric > 0) {
					onChange((prev) => ({ ...prev, usdToIdrRate: Math.round(numeric) }));
				}
			}
		} finally {
			setIsSyncing(false);
		}
	};

	return (
		<form
			onSubmit={onSubmit}
			className="rounded-2xl border border-border-subtle bg-bg-surface p-5 sm:p-6"
		>
			<div className="mb-5 flex items-center gap-3 border-b border-border-subtle pb-4">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
					<Coins className="h-5 w-5" />
				</div>
				<div>
					<h2 className="text-sm font-semibold text-text-primary sm:text-base">
						Mata Uang Utama & Kurs Manual
					</h2>
					<p className="text-xs text-text-muted">
						Digunakan untuk menghitung valuasi aset global (Saham AS, Emas USD,
						Kripto) ke portofolio.
					</p>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div>
					<label className="mb-1.5 block text-xs font-medium text-text-secondary">
						Mata Uang Pelaporan Utama
					</label>
					<select
						value={values.baseCurrency}
						onChange={(e) =>
							onChange((prev) => ({
								...prev,
								baseCurrency: e.target.value as "IDR" | "USD",
							}))
						}
						className="w-full rounded-xl border border-border-strong bg-bg-elevated px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
					>
						<option value="IDR">IDR — Rupiah Indonesia (Rp)</option>
						<option value="USD">USD — US Dollar ($)</option>
					</select>
				</div>

				<div>
					<div className="mb-1.5 flex items-center justify-between">
						<label className="text-xs font-medium text-text-secondary">
							Kurs Manual USD ke IDR
						</label>
						<button
							type="button"
							onClick={handleSyncLiveRate}
							disabled={isSyncing}
							className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline disabled:opacity-50"
						>
							<RefreshCw
								className={`h-3 w-3 ${isSyncing ? "animate-spin" : ""}`}
							/>
							<span>{isSyncing ? "Mengambil..." : "Ambil Kurs Live"}</span>
						</button>
					</div>
					<div className="relative">
						<span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-xs text-text-muted">
							Rp
						</span>
						<input
							type="number"
							min={1}
							step="any"
							value={values.usdToIdrRate}
							onChange={(e) =>
								onChange((prev) => ({
									...prev,
									usdToIdrRate: Number(e.target.value),
								}))
							}
							className="w-full rounded-xl border border-border-strong bg-bg-elevated py-2.5 pr-3.5 pl-10 font-mono text-sm tabular-nums text-text-primary focus:border-accent focus:outline-none"
						/>
					</div>
				</div>
			</div>

			<div className="mt-6 flex flex-col justify-between gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center">
				<span
					suppressHydrationWarning
					className="font-mono text-[11px] text-text-muted"
				>
					Terakhir diperbarui:{" "}
					{values.lastUpdatedAt
						? new Date(values.lastUpdatedAt).toLocaleString("id-ID")
						: "Default sistem"}
				</span>

				<button
					type="submit"
					disabled={isSaving}
					className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:opacity-50"
				>
					<Save className="h-4 w-4" />
					<span>{isSaving ? "Menyimpan..." : "Simpan Kurs"}</span>
				</button>
			</div>
		</form>
	);
}
