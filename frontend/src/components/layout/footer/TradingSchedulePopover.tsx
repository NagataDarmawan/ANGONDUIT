"use client";

import { useState, useRef, useCallback } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { TradingScheduleState, WibClockParts } from "@/types/market.type";
import { useClickOutside } from "@/hooks/useClickOutside";

interface TradingSchedulePopoverProps {
	schedule: TradingScheduleState;
	clock: WibClockParts | null;
}

export function TradingSchedulePopover({
	schedule,
	clock,
}: TradingSchedulePopoverProps) {
	const [isOpen, setIsOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);

	const closePopover = useCallback(() => setIsOpen(false), []);
	useClickOutside(containerRef, closePopover);

	return (
		<div
			ref={containerRef}
			className="relative flex shrink-0 items-center gap-3.5 border-l border-accent/25 bg-bg-surface px-4 py-1"
		>
			{/* Trigger Status Pasar */}
			<button
				type="button"
				onClick={() => setIsOpen((prev) => !prev)}
				className="group inline-flex items-center gap-1.5 text-xs text-text-secondary transition hover:text-accent focus:outline-none"
			>
				<span
					className={`h-2 w-2 rounded-full ${
						schedule.isLiveMarket
							? "bg-profit shadow-[0_0_6px_var(--theme-profit)]"
							: "bg-accent/70"
					}`}
				/>
				<span
					className={`font-medium transition ${
						isOpen ? "text-accent" : "text-text-primary group-hover:text-accent"
					}`}
				>
					{schedule.activeLabel}
				</span>
				{isOpen ? (
					<ChevronDown className="h-3.5 w-3.5 text-accent" />
				) : (
					<ChevronUp className="h-3.5 w-3.5 text-accent/80 group-hover:text-accent" />
				)}
			</button>

			{/* Tanggal, Bulan, Tahun & Jam WIB */}
			<span className="hidden text-xs font-medium tabular-nums text-text-primary sm:inline">
				{clock ? (
					<>
						{clock.dateTime}{" "}
						<span className="font-semibold text-accent">{clock.zone}</span>
					</>
				) : (
					"Memuat waktu..."
				)}
			</span>

			{/* Popover Jadwal Perdagangan Saham */}
			{isOpen && (
				<div className="animate-terminal-reveal absolute right-0 bottom-10 w-[370px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-accent/30 bg-bg-surface/98 shadow-[0_-12px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl">
					<div className="px-4 pt-3.5 pb-2.5">
						<h3 className="text-xs font-bold uppercase tracking-wider text-text-primary">
							JADWAL PERDAGANGAN SAHAM
						</h3>
					</div>

					<div className="grid grid-cols-[1.15fr_1.35fr_0.85fr] items-center border-y border-border-subtle bg-bg-elevated/80 px-4 py-2 text-xs font-semibold text-text-primary">
						<span>Sesi</span>
						<span>Waktu</span>
						<span className="text-right">Status Order</span>
					</div>

					<div className="divide-y divide-border-subtle/40 py-1">
						{schedule.rows.map((row) => {
							const isActive = row.key === schedule.activeKey;

							return (
								<div
									key={row.key}
									className={`relative grid grid-cols-[1.15fr_1.35fr_0.85fr] items-center px-4 py-2 text-xs transition ${
										isActive
											? "bg-accent-soft text-text-primary"
											: "text-text-secondary hover:bg-bg-elevated/40"
									}`}
								>
									{isActive && (
										<span className="absolute inset-y-0 left-0 w-[3px] bg-accent" />
									)}

									<div className="flex flex-col">
										<span
											className={`font-semibold ${
												isActive ? "text-accent" : "text-text-primary"
											}`}
										>
											{row.session}
										</span>
										{row.subtitle && (
											<span className="text-[11px] font-normal text-text-muted">
												{row.subtitle}
											</span>
										)}
									</div>

									<span className="tabular-nums font-medium text-text-primary">
										{row.timeRange}
									</span>

									<span
										className={`text-right font-semibold ${
											row.orderStatus === "Open"
												? "text-profit"
												: row.orderStatus === "Sending"
													? "text-accent"
													: "text-text-primary"
										}`}
									>
										{row.orderStatus}
									</span>
								</div>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
}
