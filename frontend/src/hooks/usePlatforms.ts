"use client";

import type { AssetPlatformItem } from "@/types/platform.type";
import {
	createPlatformInDb,
	deletePlatformInDb,
	getPlatformsFromDb,
} from "@/services/platform.service";
import { useMasterData } from "@/hooks/useMasterData";

export function usePlatforms() {
	const { items, isLoading, isSubmitting, error, add, remove } = useMasterData<
		AssetPlatformItem,
		{ name: string; type?: string }
	>({
		fetcher: getPlatformsFromDb,
		creator: createPlatformInDb,
		deleter: deletePlatformInDb,
		loadErrorMessage: "Gagal memuat platform",
		addErrorMessage: "Gagal menambahkan platform.",
		deleteErrorMessage: "Gagal menghapus platform.",
	});

	return {
		platforms: items,
		isLoading,
		isSubmitting,
		error,
		addPlatform: add,
		removePlatform: remove,
	};
}
