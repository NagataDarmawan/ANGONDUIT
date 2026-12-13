import {
	LayoutDashboard,
	PieChart,
	CandlestickChart,
	ArrowLeftRight,
	Coins,
	Rocket,
	FileBarChart2,
	History,
	Settings,
	type LucideIcon,
} from "lucide-react";

export interface NavModuleItem {
	label: string;
	shortLabel: string;
	href: string;
	icon: LucideIcon;
}

export const TERMINAL_MODULES: NavModuleItem[] = [
	{ label: "Dashboard", shortLabel: "Home", href: "/", icon: LayoutDashboard },
	{
		label: "Portofolio",
		shortLabel: "Portfolio",
		href: "/assets",
		icon: PieChart,
	},
	{
		label: "Market",
		shortLabel: "Market",
		href: "/market",
		icon: CandlestickChart,
	},
	{
		label: "Riwayat Transaksi",
		shortLabel: "Riwayat",
		href: "/transactions",
		icon: ArrowLeftRight,
	},
	{ label: "Dividen", shortLabel: "Dividen", href: "/dividends", icon: Coins },
	{ label: "IPO Tracker", shortLabel: "IPO", href: "/ipo", icon: Rocket },
	{
		label: "Laporan",
		shortLabel: "Laporan",
		href: "/reports",
		icon: FileBarChart2,
	},
	{
		label: "Log Aktivitas",
		shortLabel: "Log",
		href: "/activity-logs",
		icon: History,
	},
	{
		label: "Pengaturan",
		shortLabel: "Setelan",
		href: "/settings",
		icon: Settings,
	},
];

export const MOBILE_LEFT_MODULES = [
	TERMINAL_MODULES[0], // Dashboard
	TERMINAL_MODULES[1], // Portofolio
];

export const MOBILE_CENTER_MODULE = TERMINAL_MODULES[3]; // Riwayat Transaksi

export const MOBILE_RIGHT_MODULES = [
	TERMINAL_MODULES[2], // Market
	TERMINAL_MODULES[4], // Dividen
];
