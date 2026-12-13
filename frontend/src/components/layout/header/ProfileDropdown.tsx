"use client";

import { useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LogOut, User, ChevronDown } from "lucide-react";
import {
	type AccountDisplayInfo,
	MOBILE_SETTINGS_MENU_ITEMS,
	PROFILE_MENU_ITEMS,
} from "@/types/header.type";
import { useClickOutside } from "@/hooks/useClickOutside";

interface ProfileDropdownProps {
	account: AccountDisplayInfo;
	onLogout: () => void;
}

export function ProfileDropdown({ account, onLogout }: ProfileDropdownProps) {
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const currentTab = searchParams.get("tab");
	const routeSignature = `${pathname}?tab=${currentTab ?? ""}`;

	const [isOpen, setIsOpen] = useState(false);
	const [prevRouteSignature, setPrevRouteSignature] = useState(routeSignature);
	const dropdownRef = useRef<HTMLDivElement>(null);

	const closeDropdown = useCallback(() => setIsOpen(false), []);
	useClickOutside(dropdownRef, closeDropdown);

	if (prevRouteSignature !== routeSignature) {
		setPrevRouteSignature(routeSignature);
		setIsOpen(false);
	}

	const isMenuActive = (href: string) => {
		const [targetPath, query] = href.split("?");
		if (pathname !== targetPath) return false;
		if (!query) return true;
		const targetTab = new URLSearchParams(query).get("tab");
		return (currentTab || "kurs") === targetTab;
	};

	return (
		<>
			{/* Backdrop Blur di z-[60] khusus layar mobile (< lg) */}
			{isOpen &&
				typeof document !== "undefined" &&
				createPortal(
					<div
						onClick={() => setIsOpen(false)}
						aria-hidden="true"
						className="fixed inset-0 z-[60] bg-bg-base/65 backdrop-blur-sm transition-opacity lg:hidden"
					/>,
					document.body,
				)}

			{/* Wrapper Dropdown di z-[70] agar selalu tajam di atas backdrop blur */}
			<div className="relative z-[70]" ref={dropdownRef}>
				<button
					type="button"
					onClick={() => setIsOpen((prev) => !prev)}
					className={`group inline-flex items-center gap-2 rounded-full bg-bg-elevated py-0.5 pr-2.5 pl-0.5 transition hover:bg-bg-elevated/80 focus:outline-none ${
						isOpen ? "ring-1 ring-accent/50" : ""
					}`}
					aria-expanded={isOpen}
					aria-label="Menu Akun"
					title={account.displayName}
				>
					<span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-bg-base shadow-sm transition group-hover:bg-accent-hover">
						<User className="h-4 w-4 stroke-[2.25]" />
					</span>
					<ChevronDown
						className={`h-3.5 w-3.5 text-text-secondary transition-transform duration-200 group-hover:text-text-primary ${
							isOpen ? "rotate-180 text-accent" : ""
						}`}
					/>
				</button>

				{isOpen && (
					<div className="animate-terminal-reveal absolute right-0 mt-2.5 max-h-[calc(100vh-5rem)] w-64 origin-top-right overflow-y-auto rounded-2xl border border-accent/30 bg-bg-surface p-2 shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
						{/* Header Info Akun */}
						<div className="mb-1.5 flex items-center gap-2.5 border-b border-border-subtle px-3 py-2.5">
							<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-bg-base">
								<User className="h-4 w-4 stroke-[2.25]" />
							</div>
							<div className="min-w-0">
								<p className="truncate text-sm font-semibold text-text-primary">
									{account.displayName}
								</p>
								<p className="truncate font-mono text-[11px] text-text-muted">
									{account.displayEmail}
								</p>
							</div>
						</div>

						{/* Menu Navigasi Utama */}
						<div className="space-y-0.5">
							{PROFILE_MENU_ITEMS.map((item) => {
								const Icon = item.icon;
								const active = isMenuActive(item.href);
								return (
									<Link
										key={item.label}
										href={item.href}
										onClick={() => setIsOpen(false)}
										className={`${
											item.desktopOnly ? "hidden lg:flex" : "flex"
										} items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
											active
												? "bg-accent-soft text-accent"
												: "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
										}`}
									>
										<Icon className="h-4 w-4 text-accent" />
										<span>{item.label}</span>
									</Link>
								);
							})}
						</div>

						{/* Sub-Menu Pengaturan Khusus Mobile (< lg) */}
						<div className="lg:hidden">
							<div className="my-1.5 h-px bg-border-subtle" />
							<p className="px-3 pt-1 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-text-muted">
								Pengaturan
							</p>
							<div className="space-y-0.5">
								{MOBILE_SETTINGS_MENU_ITEMS.map((item) => {
									const Icon = item.icon;
									const active = isMenuActive(item.href);
									return (
										<Link
											key={item.href}
											href={item.href}
											onClick={() => setIsOpen(false)}
											className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
												active
													? "bg-accent-soft text-accent"
													: "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
											}`}
										>
											<Icon className="h-4 w-4 text-accent" />
											<span>{item.label}</span>
										</Link>
									);
								})}
							</div>
						</div>

						<div className="my-1.5 h-px bg-border-subtle" />

						{/* Tombol Keluar */}
						<button
							type="button"
							onClick={() => {
								setIsOpen(false);
								onLogout();
							}}
							className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-loss transition hover:bg-loss-soft"
						>
							<LogOut className="h-4 w-4" />
							<span>Keluar</span>
						</button>
					</div>
				)}
			</div>
		</>
	);
}
