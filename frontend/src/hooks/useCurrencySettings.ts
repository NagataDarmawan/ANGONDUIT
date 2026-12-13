"use client";

import { useSyncExternalStore } from "react";
import type { CurrencySettingsValues } from "@/types/settings.type";
import {
	CURRENCY_UPDATED_EVENT,
	getCurrencySettings,
} from "@/services/settings.service";

const SERVER_CURRENCY: CurrencySettingsValues = {
	baseCurrency: "IDR",
	usdToIdrRate: 16250,
	lastUpdatedAt: "",
};

let cachedCurrencyRaw: string | null = null;
let cachedCurrencyValue: CurrencySettingsValues = SERVER_CURRENCY;

function subscribeCurrency(callback: () => void) {
	window.addEventListener("storage", callback);
	window.addEventListener(CURRENCY_UPDATED_EVENT, callback);
	return () => {
		window.removeEventListener("storage", callback);
		window.removeEventListener(CURRENCY_UPDATED_EVENT, callback);
	};
}

function getCurrencySnapshot(): CurrencySettingsValues {
	const raw = localStorage.getItem("angonduit_currency_settings");
	if (raw !== cachedCurrencyRaw) {
		cachedCurrencyRaw = raw;
		cachedCurrencyValue = getCurrencySettings();
	}
	return cachedCurrencyValue;
}

export function useCurrencySettings(): CurrencySettingsValues {
	return useSyncExternalStore(
		subscribeCurrency,
		getCurrencySnapshot,
		() => SERVER_CURRENCY,
	);
}
