"use client";

import { useSyncExternalStore, useCallback } from "react";

const HIDE_BALANCE_KEY = "angonduit_hide_balance";
const HIDE_BALANCE_EVENT = "angonduit:hide-balance-updated";

function subscribe(callback: () => void) {
	window.addEventListener("storage", callback);
	window.addEventListener(HIDE_BALANCE_EVENT, callback);
	return () => {
		window.removeEventListener("storage", callback);
		window.removeEventListener(HIDE_BALANCE_EVENT, callback);
	};
}

function getClientSnapshot(): boolean {
	return localStorage.getItem(HIDE_BALANCE_KEY) === "true";
}

function getServerSnapshot(): boolean {
	return false;
}

export function useHideBalance() {
	const isHidden = useSyncExternalStore(
		subscribe,
		getClientSnapshot,
		getServerSnapshot,
	);

	const toggleHideBalance = useCallback(() => {
		const nextValue = !getClientSnapshot();
		localStorage.setItem(HIDE_BALANCE_KEY, String(nextValue));
		window.dispatchEvent(new Event(HIDE_BALANCE_EVENT));
	}, []);

	return {
		isHidden,
		toggleHideBalance,
	};
}
