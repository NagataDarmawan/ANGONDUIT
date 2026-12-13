"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type {
	MarketInstrumentType,
	MarketWatchlistItem,
} from "@/types/market.type";
import { formatCurrency } from "@/utils/format-currency.util";
import { getPnlTextColor } from "@/utils/pnl-color.util";

type WatchlistFilterTab = "ALL" | "HELD" | MarketInstrumentType;

interface MarketWatchlistSidebarProps {
	items: MarketWatchlistItem[];
	activeTicker: string;
	activeMarket: MarketInstrumentType;
	onSelect: (ticker: string, market: MarketInstrumentType) => void;
}

const FILTER_TABS: Array<{ id: WatchlistFilterTab; label: string }> = [
	{ id: "ALL", label: "Semua" },
	{ id: "HELD", label: "Portofolio" },
	{ id: "IDX", label: "IDX" },
	{ id: "US", label: "US" },
	{ id: "CRYPTO", label: "Kripto" },
];

const PAGE_BATCH_SIZE = 120;

export function MarketWatchlistSidebar({
	items,
	activeTicker,
	activeMarket,
	onSelect,
}: MarketWatchlistSidebarProps) {
	const [activeTab, setActiveTab] = useState<WatchlistFilterTab>("ALL");
	const [filterQuery, setFilterQuery] = useState("");
	const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);

	const handleTabChange = (tab: WatchlistFilterTab) => {
		setActiveTab(tab);
		setVisibleCount(PAGE_BATCH_SIZE);
	};

	const handleQueryChange = (value: string) => {
		setFilterQuery(value);
		setVisibleCount(PAGE_BATCH_SIZE);
	};

	const filteredItems = useMemo(() => {
		const q = filterQuery.trim().toLowerCase();
		return items.filter((item) => {
			if (activeTab === "HELD" && !item.isHeld) return false;
			if (
				activeTab !== "ALL" &&
				activeTab !== "HELD" &&
				item.market !== activeTab
			) {
				return false;
			}
			if (!q) return true;
			return (
				item.ticker.toLowerCase().includes(q) ||
				item.name.toLowerCase().includes(q)
			);
		});
	}, [items, activeTab, filterQuery]);

	const displayedItems = useMemo(
		() => filteredItems.slice(0, visibleCount),
		[filteredItems, visibleCount],
	);

	const hasMore = displayedItems.length < filteredItems.length;

	return (
		<div className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
			{/* Header & Search */}
			<div className="space-y-2.5 border-b border-border-subtle p-3">
				<div className="flex items-center justify-between">
					<h2 className="font-mono text-xs font-bold uppercase tracking-wider text-text-secondary">
						Daftar Emiten
					</h2>
					<span className="font-mono text-[10px] text-text-muted">
						{filteredItems.length.toLocaleString("id-ID")} aset
					</span>
				</div>

				<div className="relative">
					<Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
					<input
						type="text"
						value={filterQuery}
						onChange={(e) => handleQueryChange(e.target.value)}
						placeholder="Cari ticker / nama emiten..."
						className="w-full rounded-xl border border-border-strong bg-bg-elevated py-1.5 pr-2.5 pl-8 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
					/>
				</div>

				{/* Category Tabs */}
				<div className="flex gap-1 overflow-x-auto pb-0.5">
					{FILTER_TABS.map((tab) => (
						<button
							key={tab.id}
							type="button"
							onClick={() => handleTabChange(tab.id)}
							className={`rounded-lg px-2 py-1 text-[10px] font-semibold whitespace-nowrap transition ${
								activeTab === tab.id
									? "bg-accent text-bg-base"
									: "bg-bg-elevated/70 text-text-secondary hover:text-text-primary"
							}`}
						>
							{tab.label}
						</button>
					))}
				</div>
			</div>

			{/* Column Subheader */}
			<div className="flex items-center justify-between border-b border-border-subtle/70 bg-bg-elevated/40 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-text-muted">
				<span>Simbol</span>
				<span>Harga / Chg</span>
			</div>

			{/* Securities List */}
			<div className="flex-1 divide-y divide-border-subtle/50 overflow-y-auto">
				{displayedItems.length === 0 ? (
					<div className="p-6 text-center text-xs text-text-muted">
						Emiten tidak ditemukan.
					</div>
				) : (
					<>
						{displayedItems.map((item) => {
							const isSelected =
								item.ticker === activeTicker && item.market === activeMarket;
							const hasPrice =
								typeof item.lastPrice === "number" && item.lastPrice > 0;
							const hasChange = typeof item.changePct === "number";

							return (
								<button
									key={`${item.market}:${item.ticker}`}
									type="button"
									onClick={() => onSelect(item.ticker, item.market)}
									className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition ${
										isSelected ? "bg-accent-soft" : "hover:bg-bg-elevated/60"
									}`}
								>
									<div className="min-w-0 flex-1">
										<div className="flex items-center gap-1.5">
											<span
												className={`font-mono text-xs font-bold ${
													isSelected ? "text-accent" : "text-text-primary"
												}`}
											>
												{item.ticker}
											</span>
											<span className="rounded bg-bg-elevated px-1.5 py-0.5 font-mono text-[9px] font-medium text-text-muted">
												{item.market}
											</span>
											{item.isHeld && (
												<span className="rounded bg-profit/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-profit">
													HOLD
												</span>
											)}
										</div>
										<p className="mt-0.5 truncate text-[11px] text-text-muted">
											{item.name}
										</p>
									</div>

									<div className="shrink-0 text-right font-mono tabular-nums">
										<p className="text-xs font-semibold text-text-primary">
											{hasPrice
												? formatCurrency(item.lastPrice!, item.currency, {
														autoDecimals: true,
													})
												: "—"}
										</p>
										{hasChange ? (
											<p
												className={`text-[10px] font-semibold ${getPnlTextColor(
													item.changePct!,
												)}`}
											>
												{item.changePct! > 0 ? "+" : ""}
												{item.changePct!.toFixed(2)}%
											</p>
										) : (
											<p className="text-[10px] text-text-muted">Klik chart</p>
										)}
									</div>
								</button>
							);
						})}

						{hasMore && (
							<div className="p-3 text-center">
								<button
									type="button"
									onClick={() =>
										setVisibleCount((prev) => prev + PAGE_BATCH_SIZE)
									}
									className="w-full rounded-xl border border-border-strong bg-bg-elevated py-2 text-[11px] font-semibold text-text-secondary transition hover:border-accent/50 hover:text-text-primary"
								>
									Muat lebih banyak (
									{filteredItems.length - displayedItems.length} tersisa)
								</button>
							</div>
						)}
					</>
				)}
			</div>
		</div>
	);
}
