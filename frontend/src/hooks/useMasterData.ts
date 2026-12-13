"use client";

import { useState, useEffect, useCallback } from "react";

interface UseMasterDataOptions<TItem, TCreatePayload> {
	fetcher: () => Promise<TItem[]>;
	creator: (payload: TCreatePayload) => Promise<unknown>;
	deleter: (id: string) => Promise<void>;
	loadErrorMessage: string;
	addErrorMessage: string;
	deleteErrorMessage: string;
}

export function useMasterData<TItem, TCreatePayload>({
	fetcher,
	creator,
	deleter,
	loadErrorMessage,
	addErrorMessage,
	deleteErrorMessage,
}: UseMasterDataOptions<TItem, TCreatePayload>) {
	const [items, setItems] = useState<TItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);

	const refresh = useCallback(async () => {
		setIsLoading(true);
		setLoadError(null);
		try {
			const data = await fetcher();
			setItems(data);
		} catch (err) {
			setLoadError(err instanceof Error ? err.message : loadErrorMessage);
		} finally {
			setIsLoading(false);
		}
	}, [fetcher, loadErrorMessage]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void refresh();
	}, [refresh]);

	const add = async (payload: TCreatePayload): Promise<boolean> => {
		setIsSubmitting(true);
		setActionError(null);
		try {
			await creator(payload);
			await refresh();
			return true;
		} catch (err) {
			setActionError(err instanceof Error ? err.message : addErrorMessage);
			return false;
		} finally {
			setIsSubmitting(false);
		}
	};

	const remove = async (id: string): Promise<void> => {
		setActionError(null);
		try {
			await deleter(id);
			await refresh();
		} catch (err) {
			setActionError(err instanceof Error ? err.message : deleteErrorMessage);
		}
	};

	return {
		items,
		isLoading,
		isSubmitting,
		error: actionError || loadError,
		refresh,
		add,
		remove,
	};
}
