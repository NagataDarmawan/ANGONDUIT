import type { IpoTrackingStatus } from "@/types/ipo.type";

export const IPO_STATUS_TABS: {
	key: "ALL" | IpoTrackingStatus;
	label: string;
}[] = [
	{ key: "ALL", label: "Semua" },
	{ key: "DIPANTAU", label: "Dipantau" },
	{ key: "SUDAH_PESAN", label: "Sudah Pesan" },
	{ key: "MENDAPAT_PENJATAHAN", label: "Dapat Penjatahan" },
	{ key: "TIDAK_MENDAPAT", label: "Tidak Mendapat" },
	{ key: "SELESAI", label: "Selesai" },
];

export const IPO_STATUS_LABELS: Record<IpoTrackingStatus, string> = {
	DIPANTAU: "Dipantau",
	SUDAH_PESAN: "Sudah Pesan",
	MENDAPAT_PENJATAHAN: "Mendapat Penjatahan",
	TIDAK_MENDAPAT: "Tidak Mendapat",
	SELESAI: "Selesai",
};