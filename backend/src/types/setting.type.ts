export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  hideBalances?: boolean;
  numberFormat?: 'ID' | 'US';
  [key: string]: unknown;
}

export interface UserSettingsResponse {
  id: string;
  name: string;
  email: string;
  baseCurrency: string;
  usdToIdrRate: number;
  preferences: UserPreferences | null;
  updatedAt: Date;
}