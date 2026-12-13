export type { AssetCategoryItem } from "@/types/category.type";
export type { AssetPlatformItem } from "@/types/platform.type";

export type SettingsTabKey = "profil" | "kurs" | "master" | "keamanan";

export interface ProfileFormValues {
	fullName: string;
	email: string;
}

export interface CurrencySettingsValues {
	baseCurrency: "IDR" | "USD";
	usdToIdrRate: number;
	lastUpdatedAt: string;
}

export interface PasswordFormValues {
	currentPassword: string;
	newPassword: string;
	confirmPassword: string;
}
