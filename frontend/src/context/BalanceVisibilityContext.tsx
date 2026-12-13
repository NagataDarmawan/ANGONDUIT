"use client";

import type React from "react";
import { createContext, useSyncExternalStore, useCallback } from "react";

interface BalanceVisibilityContextType {
	isBalanceHidden: boolean;
	toggleBalanceVisibility: () => void;
	formatSensitiveValue: (formattedValue: string) => string;
}

const DEFAULT_CONTEXT: BalanceVisibilityContextType = {
	isBalanceHidden: false,
	toggleBalanceVisibility: () => {},
	formatSensitiveValue: (val: string) => val,
};

const BalanceVisibilityContext =
	createContext<BalanceVisibilityContextType>(DEFAULT_CONTEXT);

const STORAGE_KEY = "angonduit_hide_balance";
const STORAGE_EVENT = "angonduit-balance-visibility-change";

function subscribe(callback: () => void) {
	window.addEventListener("storage", callback);
	window.addEventListener(STORAGE_EVENT, callback);
	return () => {
		window.removeEventListener("storage", callback);
		window.removeEventListener(STORAGE_EVENT, callback);
	};
}

function getSnapshot(): boolean {
	return localStorage.getItem(STORAGE_KEY) === "true";
}

function getServerSnapshot(): boolean {
	return false;
}

export function BalanceVisibilityProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const isBalanceHidden = useSyncExternalStore(
		subscribe,
		getSnapshot,
		getServerSnapshot,
	);

	const toggleBalanceVisibility = useCallback(() => {
		const next = !getSnapshot();
		localStorage.setItem(STORAGE_KEY, String(next));
		window.dispatchEvent(new Event(STORAGE_EVENT));
	}, []);

	const formatSensitiveValue = useCallback(
		(formattedValue: string) => {
			return isBalanceHidden ? "••••••••" : formattedValue;
		},
		[isBalanceHidden],
	);

	return (
		<BalanceVisibilityContext.Provider
			value={{
				isBalanceHidden,
				toggleBalanceVisibility,
				formatSensitiveValue,
			}}
		>
			{children}
		</BalanceVisibilityContext.Provider>
	);
}
