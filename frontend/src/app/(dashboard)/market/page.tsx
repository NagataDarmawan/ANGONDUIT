"use client";

import type React from "react";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RefreshCw, Search } from "lucide-react";
import type { MarketInstrumentType } from "@/types/market.type";
import {
	MARKET_TIMEFRAME_PRESETS,
	useMarketChart,
} from "@/hooks/useMarketChart";
import { VelaCandlestickChart } from "@/components/market/VelaCandlestickChart";
import { MarketWatchlistSidebar } from "@/components/market/MarketWatchlistSidebar";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";
import { Badge } from "@/components/ui/Badge";

const MARKET_OPTIONS: Array<{ value: MarketInstrumentType; label: string }> = [
	{ value: "IDX", label: "Saham IDX" },
	{ value: "US", label: "Saham US" },
	{ value: "CRYPTO", label: "Kripto" },
];

function MarketPageContent() {
	const searchParams = useSearchParams();
	const paramTicker = searchParams.get("ticker") ?? undefined;
	const paramMarket = searchParams.get("market") as MarketInstrumentType | null;

	const {
		ticker,
		market,
		presetId,
		setPresetId,
		activePreset,
		chartData,
		watchlist,
		isLoading,
		errorMessage,
		selectSymbol,
		refreshChart,
	} = useMarketChart({
		ticker: paramTicker,
		market:
			paramMarket === "IDX" || paramMarket === "US" || paramMarket === "CRYPTO"
				? paramMarket
				: undefined,
	});

	const [searchInput, setSearchInput] = useState(ticker);
	const [searchMarket, setSearchMarket] =
		useState<MarketInstrumentType>(market);

	const handleSearchSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!searchInput.trim()) return;
		selectSymbol(searchInput, searchMarket);
	};

	const handleWatchlistSelect = (
		nextTicker: string,
		nextMarket: MarketInstrumentType,
	) => {
		setSearchInput(nextTicker);
		setSearchMarket(nextMarket);
		selectSymbol(nextTicker, nextMarket);
	};

	const currencyCode: "IDR" | "USD" =
		chartData?.currency === "USD" ? "USD" : "IDR";

	return (
		<div className="mx-auto max-w-6xl space-y-5">
			<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
				<div>
					<h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
						Market & Analisis Chart
					</h1>
					<p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
						Pantau pergerakan harga historis dan teknikal Saham Indonesia, Saham
						US, dan Kripto.
					</p>
				</div>

				<form
					onSubmit={handleSearchSubmit}
					className="flex flex-wrap items-center gap-2"
				>
					<select
						value={searchMarket}
						onChange={(e) =>
							setSearchMarket(e.target.value as MarketInstrumentType)
						}
						className="rounded-xl border border-border-strong bg-bg-surface px-3 py-2 text-xs font-medium text-text-primary focus:border-accent focus:outline-none"
					>
						{MARKET_OPTIONS.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</select>

					<div className="relative">
						<Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
						<input
							type="text"
							value={searchInput}
							onChange={(e) => setSearchInput(e.target.value.toUpperCase())}
							placeholder="Contoh: BBRI, AAPL, BTC"
							className="w-44 rounded-xl border border-border-strong bg-bg-surface py-2 pr-3 pl-9 font-mono text-xs uppercase text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
						/>
					</div>

					<button
						type="submit"
						className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg-base transition hover:bg-accent-hover"
					>
						Tampilkan
					</button>
				</form>
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
				<div className="space-y-4 lg:col-span-3">
					{/* Header Quote & Timeframe */}
					<div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-4 sm:flex-row sm:items-center">
						<div>
							<div className="flex items-center gap-2">
								<span className="font-mono text-lg font-bold text-text-primary">
									{chartData?.symbol ?? ticker}
								</span>
								<Badge variant="accent">{market}</Badge>
								<button
									type="button"
									onClick={() => void refreshChart()}
									disabled={isLoading}
									title="Muat ulang chart"
									className="rounded-lg p-1 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary disabled:opacity-50"
								>
									<RefreshCw
										className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
									/>
								</button>
							</div>

							{chartData && (
								<div className="mt-1 flex flex-wrap items-baseline gap-2.5">
									<span className="font-mono text-xl font-bold tabular-nums text-text-primary">
										{formatCurrency(
											chartData.regularMarketPrice,
											currencyCode,
											{
												autoDecimals: true,
											},
										)}
									</span>
									<span
										className={`font-mono text-xs font-semibold tabular-nums ${getPnlTextColor(
											chartData.change,
										)}`}
									>
										{chartData.change > 0 ? "+" : ""}
										{formatCurrency(chartData.change, currencyCode, {
											autoDecimals: true,
											signed: true,
										})}{" "}
										({chartData.changePct > 0 ? "+" : ""}
										{chartData.changePct.toFixed(2)}%)
									</span>
								</div>
							)}
						</div>

						<div className="flex flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-bg-elevated p-1">
							{MARKET_TIMEFRAME_PRESETS.map((preset) => (
								<button
									key={preset.id}
									type="button"
									onClick={() => setPresetId(preset.id)}
									className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
										presetId === preset.id
											? "bg-accent text-bg-base"
											: "text-text-secondary hover:text-text-primary"
									}`}
								>
									{preset.label}
								</button>
							))}
						</div>
					</div>

					{/* Chart Canvas */}
					{errorMessage ? (
						<div className="rounded-2xl border border-loss/30 bg-loss-soft p-8 text-center text-xs text-loss">
							{errorMessage}
						</div>
					) : isLoading && !chartData ? (
						<div className="flex h-[460px] items-center justify-center rounded-2xl border border-border-subtle bg-bg-surface text-xs text-text-muted sm:h-[540px]">
							Memuat data candlestick...
						</div>
					) : chartData && chartData.bars.length > 0 ? (
						<VelaCandlestickChart
							bars={chartData.bars}
							timeframe={activePreset.velaTimeframe}
						/>
					) : (
						<div className="flex h-[460px] items-center justify-center rounded-2xl border border-border-subtle bg-bg-surface text-xs text-text-muted sm:h-[540px]">
							Data candle tidak tersedia untuk instrumen ini.
						</div>
					)}
				</div>

				{/* Watchlist Sidebar */}
				<div className="lg:col-span-1">
					<MarketWatchlistSidebar
						items={watchlist}
						activeTicker={ticker}
						activeMarket={market}
						onSelect={handleWatchlistSelect}
					/>
				</div>
			</div>
		</div>
	);
}

export default function MarketPage() {
	return (
		<Suspense
			fallback={
				<div className="mx-auto max-w-6xl rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
					Menyiapkan terminal market...
				</div>
			}
		>
			<MarketPageContent />
		</Suspense>
	);
}
