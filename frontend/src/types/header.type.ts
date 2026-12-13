import {
	type LucideIcon,
	UserCircle,
	PieChart,
	FileBarChart2,
	History,
	Settings,
	User,
	Coins,
	Layers,
	ShieldCheck,
} from "lucide-react";

export interface ProfileMenuItem {
	label: string;
	href: string;
	icon: LucideIcon;
	desktopOnly?: boolean;
}

export interface AccountDisplayInfo {
	displayName: string;
	displayEmail: string;
}

export const PROFILE_MENU_ITEMS: ProfileMenuItem[] = [
	{
		label: "My Profile",
		href: "/settings?tab=profil",
		icon: UserCircle,
		desktopOnly: true,
	},
	{
		label: "Portfolio",
		href: "/assets",
		icon: PieChart,
	},
	{
		label: "Laporan",
		href: "/reports",
		icon: FileBarChart2,
	},
	{
		label: "Log Aktivitas",
		href: "/activity-logs",
		icon: History,
	},
	{
		label: "Pengaturan Akun",
		href: "/settings",
		icon: Settings,
		desktopOnly: true,
	},
];

export const MOBILE_SETTINGS_MENU_ITEMS: ProfileMenuItem[] = [
	{
		label: "Profil Akun",
		href: "/settings?tab=profil",
		icon: User,
	},
	{
		label: "Mata Uang & Kurs",
		href: "/settings?tab=kurs",
		icon: Coins,
	},
	{
		label: "Kategori & Platform",
		href: "/settings?tab=master",
		icon: Layers,
	},
	{
		label: "Keamanan",
		href: "/settings?tab=keamanan",
		icon: ShieldCheck,
	},
];
