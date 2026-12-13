"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import type { AssetItem } from "@/types/asset.type";
import type { TransactionItem } from "@/types/transaction.type";
import type { PortfolioSummary } from "@/types/report.type";
import type { IpoTrackerItem } from "@/types/ipo.type";
import { getReportSummaryFromDb } from "@/services/report.service";
import { getTransactionsFromDb } from "@/services/transaction.service";
import { getIposFromDb } from "@/services/ipo.service";
import { getAssetsFromDb } from "@/services/asset.service";
import { calculatePortfolioAssets } from "@/utils/portfolio-calculator.util";

export function useDashboard() {
	const [summary, setSummary] = useState<PortfolioSummary | null>(null);
	const [transactions, setTransactions] = useState<TransactionItem[]>([]);
	const [ipoOrders, setIpoOrders] = useState<IpoTrackerItem[]>([]);
	const [rawAssets, setRawAssets] = useState<AssetItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [errorModal, setErrorModal] = useState<string | null>(null);

	const loadDashboard = useCallback(async () => {
		setIsLoading(true);
		try {
			const [summaryData, txList, ipoList, assetList] = await Promise.all([
				getReportSummaryFromDb(),
				getTransactionsFromDb(),
				getIposFromDb(),
				getAssetsFromDb(),
			]);
			setSummary(summaryData);
			setTransactions(txList);
			setIpoOrders(ipoList);
			setRawAssets(assetList);
		} catch (err) {
			setErrorModal(
				err instanceof Error ? err.message : "Gagal memuat ringkasan dashboard",
			);
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void loadDashboard();
	}, [loadDashboard]);

	const valuedAssets = useMemo(() => {
		const rate = summary?.usdToIdrRate || 16250;
		return calculatePortfolioAssets(rawAssets, "IDR", rate);
	}, [rawAssets, summary?.usdToIdrRate]);

	return {
		summary,
		transactions,
		ipoOrders,
		valuedAssets,
		isLoading,
		errorModal,
		setErrorModal,
		refreshDashboard: loadDashboard,
	};
}
