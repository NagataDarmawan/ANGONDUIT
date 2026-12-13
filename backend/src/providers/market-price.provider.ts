type MarketSource = 'IDX' | 'US' | 'CRYPTO';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const CACHE_TTL_MS = 3 * 60 * 1000;
const cache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached<T>(key: string, value: T): void {
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (AngonDuit-Terminal)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function resolveMarketSource(categoryName: string): MarketSource | null {
  const normalized = categoryName.trim().toLowerCase();
  if (normalized.includes('saham indonesia') || normalized.includes('idx')) return 'IDX';
  if (normalized.includes('saham us') || normalized.includes('us stock')) return 'US';
  if (normalized.includes('kripto') || normalized.includes('crypto')) return 'CRYPTO';
  return null;
}

async function getIndodaxTickers(): Promise<Record<string, { last?: string }> | null> {
  const cacheKey = 'indodax:ticker_all';
  const cached = getCached<Record<string, { last?: string }>>(cacheKey);
  if (cached) return cached;

  const data = await fetchJsonWithTimeout<{ tickers?: Record<string, { last?: string }> }>(
    'https://indodax.com/api/ticker_all'
  );
  if (!data?.tickers) return null;

  setCached(cacheKey, data.tickers);
  return data.tickers;
}

async function fetchCryptoPriceIdr(ticker: string): Promise<number | null> {
  const tickers = await getIndodaxTickers();
  if (!tickers) return null;

  const pairKey = `${ticker.trim().toLowerCase()}_idr`;
  const lastStr = tickers[pairKey]?.last;
  const price = lastStr ? Number(lastStr) : NaN;
  return Number.isFinite(price) && price > 0 ? price : null;
}

async function fetchUsStockPriceUsd(ticker: string): Promise<number | null> {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) return null;

  const cleanTicker = ticker.trim().toUpperCase();
  const cacheKey = `finnhub:${cleanTicker}`;
  const cached = getCached<number>(cacheKey);
  if (cached !== null) return cached;

  const data = await fetchJsonWithTimeout<{ c?: number }>(
    `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(cleanTicker)}&token=${encodeURIComponent(apiKey)}`
  );
  const price = typeof data?.c === 'number' ? data.c : NaN;
  if (!Number.isFinite(price) || price <= 0) return null;

  setCached(cacheKey, price);
  return price;
}

async function fetchIdxStockPriceIdr(ticker: string): Promise<number | null> {
  const cleanTicker = ticker.trim().toUpperCase().replace(/\.JK$/i, '');
  const yahooSymbol = `${cleanTicker}.JK`;
  const cacheKey = `yahoo:${yahooSymbol}`;
  const cached = getCached<number>(cacheKey);
  if (cached !== null) return cached;

  const data = await fetchJsonWithTimeout<{
    chart?: { result?: Array<{ meta?: { regularMarketPrice?: number } }> };
  }>(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=1d`);

  const price = data?.chart?.result?.[0]?.meta?.regularMarketPrice;
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) return null;

  setCached(cacheKey, price);
  return price;
}

export async function fetchAssetMarketPrice(params: {
  ticker: string;
  categoryName: string;
  assetCurrency: string;
  usdToIdrRate: number;
}): Promise<number | null> {
  const source = resolveMarketSource(params.categoryName);
  if (!source) return null;

  const currency = params.assetCurrency.toUpperCase();
  const rate = params.usdToIdrRate > 0 ? params.usdToIdrRate : 16000;

  if (source === 'IDX') {
    const priceIdr = await fetchIdxStockPriceIdr(params.ticker);
    if (!priceIdr) return null;
    return currency === 'USD' ? Number((priceIdr / rate).toFixed(4)) : priceIdr;
  }

  if (source === 'US') {
    const priceUsd = await fetchUsStockPriceUsd(params.ticker);
    if (!priceUsd) return null;
    return currency === 'IDR' ? Number((priceUsd * rate).toFixed(2)) : priceUsd;
  }

  if (source === 'CRYPTO') {
    const priceIdr = await fetchCryptoPriceIdr(params.ticker);
    if (!priceIdr) return null;
    return currency === 'USD' ? Number((priceIdr / rate).toFixed(4)) : priceIdr;
  }

  return null;
}