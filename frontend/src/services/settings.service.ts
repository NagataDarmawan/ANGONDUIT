import { apiClient } from '@/services/api-client';
import type {
  CurrencySettingsValues,
  PasswordFormValues,
  ProfileFormValues,
} from '@/types/settings.type';

export const CURRENCY_UPDATED_EVENT = 'angonduit:currency-updated';
const CURRENCY_CACHE_KEY = 'angonduit_currency_settings';

const DEFAULT_CURRENCY_SETTINGS: CurrencySettingsValues = {
  baseCurrency: 'IDR',
  usdToIdrRate: 16250,
  lastUpdatedAt: '',
};

export function unwrapUserRecord(
  rawUser: unknown
): Record<string, unknown> | null {
  if (!rawUser || typeof rawUser !== 'object') return null;
  const root = rawUser as Record<string, unknown>;
  const nested =
    root.data && typeof root.data === 'object'
      ? root.data
      : root.user && typeof root.user === 'object'
        ? root.user
        : root;

  return nested as Record<string, unknown>;
}

export async function updateUserProfile(
  payload: ProfileFormValues
): Promise<ProfileFormValues> {
  const res = await apiClient<{ name?: string; email?: string }>('/settings', {
    method: 'PATCH',
    body: JSON.stringify({
      name: payload.fullName,
    }),
  });

  return {
    fullName: res.data?.name ?? payload.fullName,
    email: res.data?.email ?? payload.email,
  };
}

export async function updateUserPassword(
  payload: PasswordFormValues
): Promise<void> {
  await apiClient<null>('/settings/password', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function getCurrencySettings(): CurrencySettingsValues {
  if (typeof window === 'undefined') return DEFAULT_CURRENCY_SETTINGS;
  try {
    const raw = localStorage.getItem(CURRENCY_CACHE_KEY);
    if (!raw) return DEFAULT_CURRENCY_SETTINGS;
    return { ...DEFAULT_CURRENCY_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CURRENCY_SETTINGS;
  }
}

export function syncCurrencyCacheFromUser(
  rawUser: unknown
): CurrencySettingsValues | null {
  const u = unwrapUserRecord(rawUser);
  if (!u || (!u.baseCurrency && !u.usdToIdrRate)) return null;

  const synced: CurrencySettingsValues = {
    baseCurrency: u.baseCurrency === 'USD' ? 'USD' : 'IDR',
    usdToIdrRate: Number(u.usdToIdrRate ?? 16250),
    lastUpdatedAt: String(u.updatedAt ?? ''),
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(CURRENCY_CACHE_KEY, JSON.stringify(synced));
    window.dispatchEvent(new Event(CURRENCY_UPDATED_EVENT));
  }
  return synced;
}

export async function saveCurrencySettings(
  values: Omit<CurrencySettingsValues, 'lastUpdatedAt'>
): Promise<CurrencySettingsValues> {
  const rate = Number(values.usdToIdrRate);
  await apiClient<unknown>('/settings', {
    method: 'PATCH',
    body: JSON.stringify({
      baseCurrency: values.baseCurrency,
      usdToIdrRate: rate,
    }),
  });

  const updated: CurrencySettingsValues = {
    baseCurrency: values.baseCurrency,
    usdToIdrRate: rate,
    lastUpdatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(CURRENCY_CACHE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(CURRENCY_UPDATED_EVENT));
  }

  return updated;
}