"use client";

import { useState, useEffect, useCallback } from "react";
import type { PortfolioSummary } from "@/types/report.type";
import {
	downloadPortfolioCsvReport,
	downloadPortfolioExcelReport,
	getReportSummaryFromDb,
} from "@/services/report.service";

export function useReport() {
	const [summary, setSummary] = useState<PortfolioSummary | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [exportingType, setExportingType] = useState<"excel" | "csv" | null>(
		null,
	);
	const [errorModal, setErrorModal] = useState<string | null>(null);

	const loadSummary = useCallback(async () => {
		setIsLoading(true);
		try {
			const data = await getReportSummaryFromDb();
			setSummary(data);
		} catch (err) {
			setErrorModal(
				err instanceof Error ? err.message : "Gagal memuat laporan analitik",
			);
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void loadSummary();
	}, [loadSummary]);

	const exportReport = async (type: "excel" | "csv") => {
		setExportingType(type);
		try {
			if (type === "excel") {
				await downloadPortfolioExcelReport();
			} else {
				await downloadPortfolioCsvReport();
			}
		} catch (err) {
			setErrorModal(
				err instanceof Error ? err.message : "Gagal mengunduh file laporan",
			);
		} finally {
			setExportingType(null);
		}
	};

	return {
		summary,
		isLoading,
		exportingType,
		errorModal,
		setErrorModal,
		exportReport,
		refreshSummary: loadSummary,
	};
}
