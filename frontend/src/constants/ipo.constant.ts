import type { IpoTrackingStatus } from "@/types/ipo.type";

export const IPO_STATUS_TABS: {
	key: "ALL" | IpoTrackingStatus;
	label: string;
}[] = [
	{ key: "ALL", label: "Semua" },
	{ key: "DIPANTAU", label: "Dipantau" },
	{ key: "MASA_PENAWARAN", label: "Offering" },
	{ key: "SUDAH_PESAN", label: "Sudah Pesan" },
	{ key: "MENDAPAT_PENJATAHAN", label: "Dapat Penjatahan" },
	{ key: "LISTING", label: "Listing" },
];

export const IPO_STATUS_LABELS: Record<IpoTrackingStatus, string> = {
	DIPANTAU: "Dipantau",
	MASA_PENAWARAN: "Masa Penawaran",
	SUDAH_PESAN: "Sudah Pesan",
	MENDAPAT_PENJATAHAN: "Mendapat Penjatahan",
	TIDAK_MENDAPAT: "Tidak Mendapat",
	LISTING: "Listing",
	SELESAI: "Selesai",
};
