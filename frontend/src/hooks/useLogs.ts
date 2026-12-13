"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import type { ActivityLogItem } from "@/types/log.type";
import { getActivityLogsFromDb } from "@/services/log.service";

export function useLogs() {
	const [logs, setLogs] = useState<ActivityLogItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [actionFilter, setActionFilter] = useState("ALL");
	const [searchQuery, setSearchQuery] = useState("");
	const [errorModal, setErrorModal] = useState<string | null>(null);

	const loadLogs = useCallback(async () => {
		setIsLoading(true);
		try {
			const data = await getActivityLogsFromDb(100);
			setLogs(data);
		} catch (err) {
			setErrorModal(
				err instanceof Error ? err.message : "Gagal memuat log aktivitas",
			);
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void loadLogs();
	}, [loadLogs]);

	const filteredLogs = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		return logs.filter((log) => {
			if (actionFilter !== "ALL" && log.action.toUpperCase() !== actionFilter) {
				return false;
			}
			if (!q) return true;
			return (
				log.entity.toLowerCase().includes(q) ||
				log.description.toLowerCase().includes(q) ||
				log.action.toLowerCase().includes(q)
			);
		});
	}, [logs, actionFilter, searchQuery]);

	return {
		logs: filteredLogs,
		isLoading,
		actionFilter,
		setActionFilter,
		searchQuery,
		setSearchQuery,
		errorModal,
		setErrorModal,
		loadLogs,
	};
}
