"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
	MOBILE_CENTER_MODULE,
	MOBILE_LEFT_MODULES,
	MOBILE_RIGHT_MODULES,
	type NavModuleItem,
} from "@/constants/navigation.constant";

function NavSlot({ item, active }: { item: NavModuleItem; active: boolean }) {
	const Icon = item.icon;
	return (
		<Link
			href={item.href}
			className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 transition ${
				active ? "text-accent" : "text-text-secondary hover:text-text-primary"
			}`}
		>
			{active && (
				<span className="absolute top-0 h-[2px] w-6 rounded-full bg-accent" />
			)}
			<Icon className="h-4 w-4" />
			<span className="text-[10px] font-medium">{item.shortLabel}</span>
		</Link>
	);
}

function MobileBottomNavContent() {
	const pathname = usePathname() ?? "";

	const isActiveRoute = (href: string) =>
		href === "/"
			? pathname === "/"
			: pathname === href || pathname.startsWith(`${href}/`);

	const CenterIcon = MOBILE_CENTER_MODULE.icon;
	const isCenterActive = isActiveRoute(MOBILE_CENTER_MODULE.href);

	return (
		<div className="mx-auto grid max-w-md grid-cols-5 items-end gap-1">
			{MOBILE_LEFT_MODULES.map((item) => (
				<NavSlot
					key={item.href}
					item={item}
					active={isActiveRoute(item.href)}
				/>
			))}

			<Link
				href={MOBILE_CENTER_MODULE.href}
				aria-label={MOBILE_CENTER_MODULE.label}
				className="group relative flex flex-col items-center justify-center pb-0.5"
			>
				<span
					className={`-mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-bg-surface bg-accent text-bg-base shadow-[0_4px_16px_rgba(249,115,22,0.45)] transition-transform duration-150 group-hover:bg-accent-hover group-active:scale-95 ${
						isCenterActive ? "ring-2 ring-accent/60" : ""
					}`}
				>
					<CenterIcon className="h-5 w-5 stroke-[2.4]" />
				</span>
				<span
					className={`mt-1 text-[10px] font-semibold ${
						isCenterActive
							? "text-accent"
							: "text-text-secondary group-hover:text-text-primary"
					}`}
				>
					{MOBILE_CENTER_MODULE.shortLabel}
				</span>
			</Link>

			{MOBILE_RIGHT_MODULES.map((item) => (
				<NavSlot
					key={item.href}
					item={item}
					active={isActiveRoute(item.href)}
				/>
			))}
		</div>
	);
}

export function MobileBottomNav() {
	return (
		<nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-bg-surface/95 px-2 py-1.5 backdrop-blur-xl lg:hidden">
			<Suspense fallback={<div className="h-11" />}>
				<MobileBottomNavContent />
			</Suspense>
		</nav>
	);
}
