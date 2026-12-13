"use client";

import { useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReceiptText, Layers } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getToken } from "@/utils/storage.util";
import {
	formatAccountDisplay,
	getActiveModuleLabel,
} from "@/utils/header.util";
import { HideBalanceToggle } from "./HideBalanceToggle";
import { ProfileDropdown } from "./ProfileDropdown";

function HeaderModuleLabel() {
	const pathname = usePathname() ?? "";
	const moduleLabel = getActiveModuleLabel(pathname);

	return (
		<h1 className="hidden truncate text-sm font-medium tracking-tight text-text-secondary lg:block">
			{moduleLabel}
		</h1>
	);
}

export function Header() {
	const { user, loadProfile, logout } = useAuth();

	useEffect(() => {
		if (getToken() && !user) {
			loadProfile();
		}
	}, [user, loadProfile]);

	const account = formatAccountDisplay(user);

	return (
		<header className="fixed top-0 right-0 left-0 z-[70] border-b border-border-subtle bg-bg-surface/90 backdrop-blur-xl lg:left-[72px]">
			<div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-accent/60 to-transparent" />

			<div className="flex h-12 items-center justify-between gap-2 px-3.5 sm:px-6">
				<div className="flex min-w-0 items-center gap-3.5">
					<Link href="/" className="flex flex-col leading-none lg:hidden">
						<span className="text-[15px] font-bold tracking-tight text-text-primary">
							AngonDuit
						</span>
						<span className="-mt-0.5 pl-[29px] font-mono text-[9px] font-medium tracking-normal text-accent">
							By Nagata Darmawan
						</span>
					</Link>

					<Link href="/" className="hidden flex-col leading-none lg:flex">
						<div className="flex items-baseline">
							<span className="text-lg font-bold tracking-tight text-text-primary">
								AngonDuit
							</span>
							<span className="ml-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
								TERMINAL
							</span>
						</div>
						<span className="-mt-0.5 pl-[35px] font-mono text-[9px] font-medium tracking-normal text-accent">
							By Nagata Darmawan
						</span>
					</Link>

					<span className="hidden h-4 w-px bg-border-strong lg:block" />

					<Suspense
						fallback={
							<div className="hidden h-4 w-24 rounded bg-bg-elevated lg:block" />
						}
					>
						<HeaderModuleLabel />
					</Suspense>
				</div>

				<div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
					<Link
						href="/assets"
						title="Update Harga Aset"
						className="hidden items-center gap-1.5 rounded-lg border border-border-strong bg-bg-elevated/80 px-2.5 py-1.5 text-xs font-medium text-text-secondary transition hover:border-accent/50 hover:text-text-primary lg:inline-flex"
					>
						<Layers className="h-3.5 w-3.5 text-accent" />
						<span>Update Harga</span>
					</Link>

					<Link
						href="/transactions"
						title="Riwayat Transaksi"
						className="hidden items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-bg-base transition hover:bg-accent-hover lg:inline-flex"
					>
						<ReceiptText className="h-3.5 w-3.5 stroke-[2.2]" />
						<span>Riwayat Transaksi</span>
					</Link>

					<div className="mx-0.5 hidden h-4 w-px bg-border-strong lg:block" />

					<HideBalanceToggle />
					<Suspense
						fallback={<div className="h-8 w-12 rounded-full bg-bg-elevated" />}
					>
						<ProfileDropdown account={account} onLogout={logout} />
					</Suspense>
				</div>
			</div>
		</header>
	);
}
