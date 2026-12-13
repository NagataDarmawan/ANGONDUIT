"use client";

import type React from "react";
import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/utils/storage.util";
import { BalanceVisibilityProvider } from "@/context/BalanceVisibilityContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/header/Header";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Footer } from "@/components/layout/footer/Footer";

function subscribeToken(callback: () => void) {
	window.addEventListener("storage", callback);
	return () => window.removeEventListener("storage", callback);
}

function getTokenSnapshot(): boolean {
	return Boolean(getToken());
}

function getServerTokenSnapshot(): boolean {
	return true;
}

export default function DashboardLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const router = useRouter();
	const hasToken = useSyncExternalStore(
		subscribeToken,
		getTokenSnapshot,
		getServerTokenSnapshot,
	);

	useEffect(() => {
		if (!hasToken) {
			router.replace("/login");
		}
	}, [hasToken, router]);

	return (
		<BalanceVisibilityProvider>
			<div className="min-h-screen bg-bg-base text-text-primary">
				{/* Mini Rail Sidebar untuk Desktop */}
				<Sidebar />

				{/* Area Utama (Fixed Top Bar + Konten Halaman + Fixed Ticker Footer) */}
				<div className="flex min-h-screen flex-col lg:pl-[72px]">
					<Header />
					<main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-[68px] pb-24 sm:px-6 lg:pt-[72px] lg:pb-12">
						{hasToken ? children : null}
					</main>
					<Footer />
				</div>

				{/* Bottom Navigation Bar untuk Mobile */}
				<MobileBottomNav />
			</div>
		</BalanceVisibilityProvider>
	);
}
