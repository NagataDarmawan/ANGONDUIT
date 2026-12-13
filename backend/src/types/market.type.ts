export type MarketInstrumentType = 'IDX' | 'US' | 'CRYPTO';

export type MarketChartRange =
  | '1d'
  | '5d'
  | '1mo'
  | '3mo'
  | '6mo'
  | '1y'
  | '2y'
  | '5y'
  | 'max';

export type MarketChartInterval =
  | '5m'
  | '15m'
  | '30m'
  | '1h'
  | '1d'
  | '1wk'
  | '1mo';

export interface OhlcvBar {
  time: number; // Unix timestamp in seconds (kompatibel dengan @luxalgo/vela)
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketChartResponse {
  ticker: string;
  symbol: string;
  market: MarketInstrumentType;
  currency: string;
  regularMarketPrice: number;
  previousClose: number;
  change: number;
  changePct: number;
  range: MarketChartRange;
  interval: MarketChartInterval;
  bars: OhlcvBar[];
}