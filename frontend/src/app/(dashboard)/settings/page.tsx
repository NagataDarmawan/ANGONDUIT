"use client";

import type React from "react";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { User, Coins, Layers, CheckCircle2, AlertCircle } from "lucide-react";
import type { SettingsTabKey } from "@/types/settings.type";
import { useSettings } from "@/hooks/useSettings";
import { ProfileSettingsCard } from "@/components/settings/ProfileSettingsCard";
import { CurrencySettingsCard } from "@/components/settings/CurrencySettingsCard";
import { CategoryManager } from "@/components/settings/CategoryManager";
import { PlatformManager } from "@/components/settings/PlatformManager";

const VALID_TABS: SettingsTabKey[] = ["profil", "kurs", "master"];

const TABS: { key: SettingsTabKey; label: string; icon: React.ElementType }[] =
	[
		{ key: "profil", label: "Profil Akun", icon: User },
		{ key: "kurs", label: "Mata Uang & Kurs", icon: Coins },
		{ key: "master", label: "Kategori & Platform", icon: Layers },
	];

function isValidTab(value: string | null): value is SettingsTabKey {
	if (value === "keamanan") return true;
	return value !== null && VALID_TABS.includes(value as SettingsTabKey);
}

function normalizeTab(value: string | null): SettingsTabKey {
	if (value === "keamanan") return "profil";
	return isValidTab(value) ? value : "kurs";
}

function SettingsContent() {
	const searchParams = useSearchParams();
	const tabParam = searchParams.get("tab");

	const [prevTabParam, setPrevTabParam] = useState(tabParam);
	const [activeTab, setActiveTab] = useState<SettingsTabKey>(() =>
		normalizeTab(tabParam),
	);

	if (prevTabParam !== tabParam) {
		setPrevTabParam(tabParam);
		if (isValidTab(tabParam)) {
			setActiveTab(normalizeTab(tabParam));
		}
	}

	const {
		profileForm,
		setProfileForm,
		isSavingProfile,
		handleSaveProfile,
		currencyForm,
		setCurrencyForm,
		isSavingCurrency,
		handleSaveCurrency,
		passwordForm,
		setPasswordForm,
		isSavingPassword,
		handleSavePassword,
		feedback,
	} = useSettings();

	const activeTabMeta = TABS.find((t) => t.key === activeTab);

	return (
		<div className="mx-auto max-w-4xl space-y-5">
			<div>
				<h1 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
					<span className="lg:hidden">
						{activeTabMeta?.label ?? "Pengaturan"}
					</span>
					<span className="hidden lg:inline">Pengaturan Terminal</span>
				</h1>
				<p className="mt-0.5 text-xs text-text-secondary sm:text-sm">
					Kelola identitas akun, keamanan password, kurs konversi USD/IDR
					manual, serta master kategori dan platform.
				</p>
			</div>

			{feedback && (
				<div
					className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
						feedback.type === "success"
							? "border-profit/30 bg-profit/10 text-profit"
							: "border-loss/30 bg-loss-soft text-loss"
					}`}
				>
					{feedback.type === "success" ? (
						<CheckCircle2 className="h-4 w-4 shrink-0" />
					) : (
						<AlertCircle className="h-4 w-4 shrink-0" />
					)}
					<span>{feedback.message}</span>
				</div>
			)}

			<div className="hidden gap-1.5 overflow-x-auto rounded-2xl border border-border-subtle bg-bg-surface p-1.5 lg:flex">
				{TABS.map((tab) => {
					const Icon = tab.icon;
					const isActive = activeTab === tab.key;
					return (
						<button
							key={tab.key}
							type="button"
							onClick={() => setActiveTab(tab.key)}
							className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition ${
								isActive
									? "bg-accent text-bg-base shadow-sm"
									: "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
							}`}
						>
							<Icon className="h-4 w-4" />
							<span>{tab.label}</span>
						</button>
					);
				})}
			</div>

			{activeTab === "profil" && (
				<ProfileSettingsCard
					values={profileForm}
					onChange={setProfileForm}
					onSubmit={handleSaveProfile}
					isSaving={isSavingProfile}
					passwordValues={passwordForm}
					onPasswordChange={setPasswordForm}
					onPasswordSubmit={handleSavePassword}
					isSavingPassword={isSavingPassword}
				/>
			)}

			{activeTab === "kurs" && (
				<CurrencySettingsCard
					values={currencyForm}
					onChange={setCurrencyForm}
					onSubmit={handleSaveCurrency}
					isSaving={isSavingCurrency}
				/>
			)}

			{activeTab === "master" && (
				<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
					<CategoryManager />
					<PlatformManager />
				</div>
			)}
		</div>
	);
}

export default function SettingsPage() {
	return (
		<Suspense
			fallback={
				<div className="mx-auto max-w-4xl rounded-2xl border border-border-subtle bg-bg-surface p-6 text-xs text-text-muted">
					Memuat pengaturan...
				</div>
			}
		>
			<SettingsContent />
		</Suspense>
	);
}
