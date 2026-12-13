import { apiClient } from "@/services/api-client";
import type { PortfolioSummary } from "@/types/report.type";

const API_BASE_URL =
	process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function getReportSummaryFromDb(): Promise<PortfolioSummary> {
	const res = await apiClient<PortfolioSummary>("/reports/summary", {
		method: "GET",
	});
	if (!res.data) {
		throw new Error("Data ringkasan laporan tidak ditemukan");
	}
	return res.data;
}

async function downloadReportBlob(
	endpoint: "/reports/export/excel" | "/reports/export/csv",
	fallbackFilename: string,
): Promise<void> {
	const token =
		typeof window !== "undefined"
			? localStorage.getItem("angonduit_token") || localStorage.getItem("token")
			: null;

	const response = await fetch(`${API_BASE_URL}${endpoint}`, {
		method: "GET",
		headers: token ? { Authorization: `Bearer ${token}` } : {},
	});

	if (!response.ok) {
		throw new Error("Gagal mengunduh file laporan dari server");
	}

	const disposition = response.headers.get("Content-Disposition");
	const match = disposition?.match(/filename="?([^"]+)"?/i);
	const filename = match?.[1] || fallbackFilename;

	const blob = await response.blob();
	const url = window.URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	window.URL.revokeObjectURL(url);
}

export async function downloadPortfolioExcelReport(): Promise<void> {
	await downloadReportBlob("/reports/export/excel", "Laporan-AngonDuit.xlsx");
}

export async function downloadPortfolioCsvReport(): Promise<void> {
	await downloadReportBlob("/reports/export/csv", "Laporan-AngonDuit.csv");
}
