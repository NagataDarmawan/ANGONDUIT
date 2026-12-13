"use client";

import type { AssetCategoryItem } from "@/types/category.type";
import {
	createCategoryInDb,
	deleteCategoryInDb,
	getCategoriesFromDb,
} from "@/services/category.service";
import { useMasterData } from "@/hooks/useMasterData";

export function useCategories() {
	const { items, isLoading, isSubmitting, error, add, remove } = useMasterData<
		AssetCategoryItem,
		string
	>({
		fetcher: getCategoriesFromDb,
		creator: createCategoryInDb,
		deleter: deleteCategoryInDb,
		loadErrorMessage: "Gagal memuat kategori",
		addErrorMessage: "Gagal menambahkan kategori.",
		deleteErrorMessage: "Gagal menghapus kategori.",
	});

	return {
		categories: items,
		isLoading,
		isSubmitting,
		error,
		addCategory: add,
		removeCategory: remove,
	};
}
