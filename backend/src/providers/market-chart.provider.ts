import {
  MarketChartInterval,
  MarketChartRange,
  MarketChartResponse,
  MarketInstrumentType,
  OhlcvBar,
} from '../types/market.type.js';
import { IDX_STOCK_CATALOG } from '../constants/idx-stocks.constant.js';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const CHART_CACHE_TTL_MS = 3 * 60 * 1000;
const DIRECTORY_CACHE_TTL_MS = 10 * 60 * 1000;

const chartCache = new Map<string, CacheEntry<MarketChartResponse>>();
const cryptoSummaryCache = new Map<string, CacheEntry<MarketDirectoryItem[]>>();
const directoryCache = new Map<string, CacheEntry<MarketDirectoryItem[]>>();

export interface MarketDirectoryItem {
  ticker: string;
  name: string;
  market: MarketInstrumentType;
  currency: 'IDR' | 'USD';
  lastPrice?: number;
  changePct?: number;
}

function getCachedValue<T>(
  store: Map<string, CacheEntry<T>>,
  key: string
): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

function setCachedValue<T>(
  store: Map<string, CacheEntry<T>>,
  key: string,
  value: T,
  ttlMs = CHART_CACHE_TTL_MS
): void {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

function pushValidOhlcvBar(
  bars: OhlcvBar[],
  rawTime: unknown,
  rawOpen: unknown,
  rawHigh: unknown,
  rawLow: unknown,
  rawClose: unknown,
  rawVolume: unknown
): void {
  const time = Number(rawTime);
  const open = Number(rawOpen);
  const high = Number(rawHigh);
  const low = Number(rawLow);
  const close = Number(rawClose);
  const volume = Number(rawVolume ?? 0);

  if (
    Number.isFinite(time) &&
    Number.isFinite(open) &&
    Number.isFinite(high) &&
    Number.isFinite(low) &&
    Number.isFinite(close) &&
    open > 0
  ) {
    bars.push({
      time: time > 1e12 ? Math.floor(time / 1000) : time,
      open,
      high,
      low,
      close,
      volume: Number.isFinite(volume) ? volume : 0,
    });
  }
}

function mapIntervalToIndodaxTf(interval: MarketChartInterval): string {
  switch (interval) {
    case '5m':
      return '5';
    case '15m':
      return '15';
    case '30m':
      return '30';
    case '1h':
      return '60';
    case '1wk':
    case '1mo':
      return '1W';
    default:
      return '1D';
  }
}

function mapRangeToSeconds(range: MarketChartRange): number {
  const day = 24 * 60 * 60;
  switch (range) {
    case '1d':
      return 2 * day;
    case '5d':
      return 7 * day;
    case '1mo':
      return 35 * day;
    case '3mo':
      return 95 * day;
    case '6mo':
      return 190 * day;
    case '1y':
      return 370 * day;
    case '2y':
      return 740 * day;
    default:
      return 1500 * day;
  }
}

interface IndodaxHistoryBar {
  Time?: number;
  Open?: number | string;
  High?: number | string;
  Low?: number | string;
  Close?: number | string;
  Volume?: number | string;
}

interface IndodaxTradingViewPayload {
  s?: string;
  t?: number[];
  o?: Array<number | string>;
  h?: Array<number | string>;
  l?: Array<number | string>;
  c?: Array<number | string>;
  v?: Array<number | string>;
}

async function fetchIndodaxOhlcvChart(params: {
  ticker: string;
  range: MarketChartRange;
  interval: MarketChartInterval;
}): Promise<MarketChartResponse | null> {
  const cleanTicker = params.ticker
    .trim()
    .toUpperCase()
    .replace(/_IDR$/i, '')
    .replace(/-IDR$/i, '')
    .replace(/IDR$/i, '')
    .replace(/-USD$/i, '')
    .replace(/USDT$/i, '');

  const indodaxSymbol = `${cleanTicker}IDR`;
  const cacheKey = `indodax:ohlcv:${indodaxSymbol}:${params.range}:${params.interval}`;
  const cached = getCachedValue(chartCache, cacheKey);
  if (cached) return cached;

  const to = Math.floor(Date.now() / 1000);
  const from = to - mapRangeToSeconds(params.range);
  const tf = mapIntervalToIndodaxTf(params.interval);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const url = `https://indodax.com/tradingview/history_v2?from=${from}&to=${to}&tf=${encodeURIComponent(
      tf
    )}&symbol=${encodeURIComponent(indodaxSymbol)}`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (AngonDuit-Terminal)',
        Accept: 'application/json',
      },
    });

    if (!res.ok) return null;

    const raw = (await res.json()) as
      | IndodaxHistoryBar[]
      | IndodaxTradingViewPayload;

    const bars: OhlcvBar[] = [];

    if (Array.isArray(raw)) {
      for (const item of raw) {
        pushValidOhlcvBar(
          bars,
          item.Time,
          item.Open,
          item.High,
          item.Low,
          item.Close,
          item.Volume
        );
      }
    } else if (raw && Array.isArray(raw.t)) {
      for (let i = 0; i < raw.t.length; i += 1) {
        pushValidOhlcvBar(
          bars,
          raw.t[i],
          raw.o?.[i],
          raw.h?.[i],
          raw.l?.[i],
          raw.c?.[i],
          raw.v?.[i]
        );
      }
    }

    bars.sort((a, b) => a.time - b.time);

    const firstBar = bars[0];
    const lastBar = bars.at(-1);
    if (!firstBar || !lastBar) return null;

    const prevBar = bars.length > 1 ? bars[bars.length - 2] : firstBar;
    const regularMarketPrice = lastBar.close;
    const previousClose = prevBar ? prevBar.close : firstBar.open;
    const change = regularMarketPrice - previousClose;
    const changePct = previousClose > 0 ? (change / previousClose) * 100 : 0;

    const formatted: MarketChartResponse = {
      ticker: cleanTicker,
      symbol: `${cleanTicker}/IDR`,
      market: 'CRYPTO',
      currency: 'IDR',
      regularMarketPrice,
      previousClose,
      change,
      changePct,
      range: params.range,
      interval: params.interval,
      bars,
    };

    setCachedValue(chartCache, cacheKey, formatted);
    return formatted;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface IndodaxSummariesResponse {
  tickers?: Record<
    string,
    {
      last?: string;
      vol_idr?: string;
      name?: string;
    }
  >;
  prices_24h?: Record<string, string>;
}

export async function fetchAllIndodaxCryptoSummaries(): Promise<
  MarketDirectoryItem[]
> {
  const cacheKey = 'indodax:all-summaries';
  const cached = getCachedValue(cryptoSummaryCache, cacheKey);
  if (cached) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch('https://indodax.com/api/summaries', {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (AngonDuit-Terminal)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return [];

    const data = (await res.json()) as IndodaxSummariesResponse;
    const tickers = data.tickers ?? {};
    const prices24h = data.prices_24h ?? {};

    const items: Array<MarketDirectoryItem & { volIdr: number }> = [];

    for (const [pairKey, info] of Object.entries(tickers)) {
      if (!pairKey.endsWith('_idr')) continue;

      const baseTicker = pairKey.replace(/_idr$/i, '').toUpperCase();
      if (!baseTicker) continue;

      const lastPrice = Number(info.last ?? 0);
      if (!Number.isFinite(lastPrice) || lastPrice <= 0) continue;

      const compactKey = pairKey.replace('_', '').toLowerCase();
      const prev24h = Number(prices24h[compactKey] ?? 0);
      const changePct =
        Number.isFinite(prev24h) && prev24h > 0
          ? ((lastPrice - prev24h) / prev24h) * 100
          : 0;

      const volIdr = Number(info.vol_idr ?? 0);

      items.push({
        ticker: baseTicker,
        name: info.name?.trim() || `${baseTicker} / IDR`,
        market: 'CRYPTO',
        currency: 'IDR',
        lastPrice,
        changePct,
        volIdr: Number.isFinite(volIdr) ? volIdr : 0,
      });
    }

    items.sort((a, b) => b.volIdr - a.volIdr);

    const cleanItems: MarketDirectoryItem[] = items.map(
      ({ volIdr: _vol, ...rest }) => rest
    );

    setCachedValue(cryptoSummaryCache, cacheKey, cleanItems);
    return cleanItems;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

interface FinnhubSymbolRaw {
  symbol?: string;
  description?: string;
  type?: string;
  currency?: string;
}

export async function fetchAllUsStockDirectory(): Promise<
  MarketDirectoryItem[]
> {
  const cacheKey = 'directory:US';
  const cached = getCachedValue(directoryCache, cacheKey);
  if (cached) return cached;

  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) return [];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/stock/symbol?exchange=US&token=${encodeURIComponent(
        apiKey
      )}`,
      {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (AngonDuit-Terminal)',
          Accept: 'application/json',
        },
      }
    );

    if (!res.ok) return [];

    const rawList = (await res.json()) as FinnhubSymbolRaw[];
    if (!Array.isArray(rawList)) return [];

    const seen = new Set<string>();
    const items: MarketDirectoryItem[] = [];

    for (const item of rawList) {
      if (item.type !== 'Common Stock') continue;
      const ticker = (item.symbol ?? '').trim().toUpperCase();
      if (!ticker || ticker.includes('.') || seen.has(ticker)) continue;

      seen.add(ticker);
      items.push({
        ticker,
        name: (item.description ?? ticker).trim(),
        market: 'US',
        currency: 'USD',
      });
    }

    items.sort((a, b) => a.ticker.localeCompare(b.ticker));
    setCachedValue(directoryCache, cacheKey, items, 24 * 60 * 60 * 1000);
    return items;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

interface YahooScreenerResponse {
  finance?: {
    result?: Array<{
      quotes?: Array<{
        symbol?: string;
        shortName?: string;
        longName?: string;
        regularMarketPrice?: number;
        regularMarketChangePercent?: number;
      }>;
    }>;
  };
}

export async function fetchAllIdxStockDirectory(): Promise<
  MarketDirectoryItem[]
> {
  const cacheKey = 'directory:IDX:CATALOG';
  const cached = getCachedValue(directoryCache, cacheKey);
  if (cached) return cached;

  const mergedMap = new Map<string, MarketDirectoryItem>();

  for (const item of IDX_STOCK_CATALOG) {
    mergedMap.set(item.ticker, {
      ticker: item.ticker,
      name: item.name,
      market: 'IDX',
      currency: 'IDR',
    });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(
      'https://query1.finance.yahoo.com/v1/finance/screener/predefined/saved?formatted=false&lang=en-US&region=ID&scrIds=most_actives_id&count=250',
      {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (AngonDuit-Terminal)',
          Accept: 'application/json',
        },
      }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as YahooScreenerResponse;
      const quotes = data.finance?.result?.[0]?.quotes ?? [];

      for (const q of quotes) {
        const rawSym = (q.symbol ?? '').trim().toUpperCase();
        if (!rawSym.endsWith('.JK')) continue;
        const cleanTicker = rawSym.replace(/\.JK$/i, '');
        if (!/^[A-Z]{4}$/.test(cleanTicker)) continue;

        const existing = mergedMap.get(cleanTicker);
        const price =
          typeof q.regularMarketPrice === 'number' && q.regularMarketPrice > 0
            ? q.regularMarketPrice
            : existing?.lastPrice;
        const changePct =
          typeof q.regularMarketChangePercent === 'number'
            ? q.regularMarketChangePercent
            : existing?.changePct;

        mergedMap.set(cleanTicker, {
          ticker: cleanTicker,
          name: existing?.name || (q.longName || q.shortName || cleanTicker).trim(),
          market: 'IDX',
          currency: 'IDR',
          lastPrice: price,
          changePct,
        });
      }
    }
  } catch {
    // Tetap kembalikan seluruh katalog IDX meski screener gagal
  }

  const result = Array.from(mergedMap.values()).sort((a, b) => {
    const aHasPrice = typeof a.lastPrice === 'number' ? 1 : 0;
    const bHasPrice = typeof b.lastPrice === 'number' ? 1 : 0;
    if (aHasPrice !== bHasPrice) return bHasPrice - aHasPrice;
    return a.ticker.localeCompare(b.ticker);
  });

  setCachedValue(directoryCache, cacheKey, result, DIRECTORY_CACHE_TTL_MS);
  return result;
}

function formatYahooSymbol(
  rawTicker: string,
  market: MarketInstrumentType
): { cleanTicker: string; yahooSymbol: string } {
  const upper = rawTicker.trim().toUpperCase();

  if (market === 'IDX') {
    const clean = upper.replace(/\.JK$/i, '');
    return { cleanTicker: clean, yahooSymbol: `${clean}.JK` };
  }

  return { cleanTicker: upper, yahooSymbol: upper };
}

interface YahooChartPayload {
  chart?: {
    result?: Array<{
      meta?: {
        currency?: string;
        regularMarketPrice?: number;
        chartPreviousClose?: number;
        previousClose?: number;
      };
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          open?: Array<number | null>;
          high?: Array<number | null>;
          low?: Array<number | null>;
          close?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
      };
    }>;
  };
}

export async function fetchMarketOhlcvChart(params: {
  ticker: string;
  market: MarketInstrumentType;
  range: MarketChartRange;
  interval: MarketChartInterval;
}): Promise<MarketChartResponse | null> {
  if (params.market === 'CRYPTO') {
    return fetchIndodaxOhlcvChart({
      ticker: params.ticker,
      range: params.range,
      interval: params.interval,
    });
  }

  const { cleanTicker, yahooSymbol } = formatYahooSymbol(
    params.ticker,
    params.market
  );
  const cacheKey = `ohlcv:${yahooSymbol}:${params.range}:${params.interval}`;
  const cached = getCachedValue(chartCache, cacheKey);
  if (cached) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      yahooSymbol
    )}?range=${encodeURIComponent(params.range)}&interval=${encodeURIComponent(
      params.interval
    )}`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (AngonDuit-Terminal)',
        Accept: 'application/json',
      },
    });

    if (!res.ok) return null;

    const payload = (await res.json()) as YahooChartPayload;
    const result = payload.chart?.result?.[0];
    const timestamps = result?.timestamp ?? [];
    const quote = result?.indicators?.quote?.[0];

    if (!result || timestamps.length === 0 || !quote) return null;

    const opens = quote.open ?? [];
    const highs = quote.high ?? [];
    const lows = quote.low ?? [];
    const closes = quote.close ?? [];
    const volumes = quote.volume ?? [];

    const bars: OhlcvBar[] = [];
    for (let i = 0; i < timestamps.length; i += 1) {
      pushValidOhlcvBar(
        bars,
        timestamps[i],
        opens[i],
        highs[i],
        lows[i],
        closes[i],
        volumes[i]
      );
    }

    const firstBar = bars[0];
    const lastBar = bars.at(-1);
    if (!firstBar || !lastBar) return null;

    const meta = result.meta;
    const regularMarketPrice =
      typeof meta?.regularMarketPrice === 'number' && meta.regularMarketPrice > 0
        ? meta.regularMarketPrice
        : lastBar.close;

    const previousClose =
      typeof meta?.chartPreviousClose === 'number' && meta.chartPreviousClose > 0
        ? meta.chartPreviousClose
        : typeof meta?.previousClose === 'number' && meta.previousClose > 0
          ? meta.previousClose
          : firstBar.open;

    const change = regularMarketPrice - previousClose;
    const changePct = previousClose > 0 ? (change / previousClose) * 100 : 0;

    const formatted: MarketChartResponse = {
      ticker: cleanTicker,
      symbol: yahooSymbol,
      market: params.market,
      currency: meta?.currency || (params.market === 'IDX' ? 'IDR' : 'USD'),
      regularMarketPrice,
      previousClose,
      change,
      changePct,
      range: params.range,
      interval: params.interval,
      bars,
    };

    setCachedValue(chartCache, cacheKey, formatted);
    return formatted;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}