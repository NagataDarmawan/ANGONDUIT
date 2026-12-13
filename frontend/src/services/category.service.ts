import { apiClient } from "@/services/api-client";
import type { AssetCategoryItem } from "@/types/category.type";

export async function getCategoriesFromDb(): Promise<AssetCategoryItem[]> {
	const res = await apiClient<AssetCategoryItem[]>("/categories", {
		method: "GET",
	});
	return res.data ?? [];
}

export async function createCategoryInDb(
	name: string,
): Promise<AssetCategoryItem> {
	const res = await apiClient<AssetCategoryItem>("/categories", {
		method: "POST",
		body: JSON.stringify({ name }),
	});
	if (!res.data) throw new Error("Gagal menambahkan kategori");
	return res.data;
}

export async function deleteCategoryInDb(id: string): Promise<void> {
	await apiClient<null>(`/categories/${id}`, { method: "DELETE" });
}
