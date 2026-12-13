"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TrendingUp } from "lucide-react";
import { TERMINAL_MODULES } from "@/constants/navigation.constant";

function SidebarNav() {
	const pathname = usePathname() ?? "";

	const isActiveRoute = (href: string) =>
		href === "/"
			? pathname === "/"
			: pathname === href || pathname.startsWith(`${href}/`);

	return (
		<nav className="flex-1 space-y-1.5 overflow-y-auto px-1.5 py-3">
			{TERMINAL_MODULES.map(({ label, shortLabel, href, icon: Icon }) => {
				const active = isActiveRoute(href);

				return (
					<Link
						key={href}
						href={href}
						title={label}
						className={`group relative flex flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2.5 text-center transition-all ${
							active
								? "bg-accent-soft text-accent"
								: "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
						}`}
					>
						{active && (
							<span className="absolute inset-y-2 left-0 w-[2.5px] rounded-r-full bg-accent" />
						)}
						<Icon
							className={`h-5 w-5 transition-transform duration-150 ${
								active ? "scale-105 text-accent" : "group-hover:scale-105"
							}`}
						/>
						<span className="w-full truncate text-[10px] font-medium leading-tight">
							{shortLabel}
						</span>
					</Link>
				);
			})}
		</nav>
	);
}

export function Sidebar() {
	return (
		<aside className="fixed inset-y-0 left-0 z-40 hidden w-[72px] flex-col border-r border-border-subtle bg-bg-surface/95 backdrop-blur-xl lg:flex">
			<Link
				href="/"
				title="AngonDuit Terminal"
				className="flex h-12 shrink-0 items-center justify-center border-b border-border-subtle transition hover:bg-bg-elevated"
			>
				<TrendingUp className="h-6 w-6 text-accent" />
			</Link>

			<Suspense fallback={<div className="flex-1" />}>
				<SidebarNav />
			</Suspense>
		</aside>
	);
}
