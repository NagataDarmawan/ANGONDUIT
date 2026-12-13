import { apiClient } from "@/services/api-client";
import type { AssetPlatformItem } from "@/types/platform.type";

export async function getPlatformsFromDb(): Promise<AssetPlatformItem[]> {
	const res = await apiClient<AssetPlatformItem[]>("/platforms", {
		method: "GET",
	});
	return res.data ?? [];
}

export async function createPlatformInDb(payload: {
	name: string;
	type?: string;
}): Promise<AssetPlatformItem> {
	const res = await apiClient<AssetPlatformItem>("/platforms", {
		method: "POST",
		body: JSON.stringify(payload),
	});
	if (!res.data) throw new Error("Gagal menambahkan platform");
	return res.data;
}

export async function deletePlatformInDb(id: string): Promise<void> {
	await apiClient<null>(`/platforms/${id}`, { method: "DELETE" });
}
