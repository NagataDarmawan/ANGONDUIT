import { apiClient } from "@/services/api-client";
import type { ActivityLogItem } from "@/types/log.type";

export async function getActivityLogsFromDb(
	limit = 100,
): Promise<ActivityLogItem[]> {
	const res = await apiClient<ActivityLogItem[]>(
		`/logs?limit=${encodeURIComponent(limit)}`,
		{ method: "GET" },
	);
	return res.data ?? [];
}
