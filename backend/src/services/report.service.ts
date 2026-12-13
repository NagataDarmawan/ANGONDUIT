import { prisma } from '../config/prisma.js';
import { syncUsdToIdrRate } from '../helpers/currency.helper.js';
import { formatDateISO } from '../helpers/date.helper.js';
import { buildPortfolioWorkbook } from '../exporters/excel.exporter.js';
import { buildPortfolioCsv } from '../exporters/csv.exporter.js';
import type {
  PortfolioSummary,
  AssetReportRow,
  TransactionReportRow,
} from '../types/report.type.js';

type AllocationBucket = { name: string; valueIdr: number; capitalIdr: number };

const accumulateBucket = (
  map: Record<string, AllocationBucket>,
  name: string,
  valueIdr: number,
  capitalIdr: number
) => {
  if (!map[name]) {
    map[name] = { name, valueIdr: 0, capitalIdr: 0 };
  }
  map[name].valueIdr += valueIdr;
  map[name].capitalIdr += capitalIdr;
};

const fetchPortfolioData = (userId: string) =>
  Promise.all([
    prisma.asset.findMany({
      where: { userId },
      include: {
        category: { select: { id: true, name: true } },
        platform: { select: { id: true, name: true } },
      },
      orderBy: { ticker: 'asc' },
    }),
    prisma.transaction.findMany({
      where: { userId },
      include: {
        asset: { select: { ticker: true, currency: true } },
        platform: { select: { name: true } },
      },
      orderBy: { date: 'desc' },
    }),
  ]);

export const getPortfolioSummary = async (
  userId: string
): Promise<PortfolioSummary> => {
  const [usdToIdrRate, [assets, transactions]] = await Promise.all([
    syncUsdToIdrRate(userId),
    fetchPortfolioData(userId),
  ]);

  let totalCapitalIdr = 0;
  let totalMarketValueIdr = 0;

  const byCategory: Record<string, AllocationBucket> = {};
  const byPlatform: Record<string, AllocationBucket> = {};

  for (const asset of assets) {
    const rate = asset.currency === 'USD' ? usdToIdrRate : 1;
    const capitalIdr = Number(asset.totalCapital) * rate;
    const valueIdr =
      Number(asset.totalUnits) * Number(asset.currentPrice) * rate;

    totalCapitalIdr += capitalIdr;
    totalMarketValueIdr += valueIdr;

    accumulateBucket(byCategory, asset.category.name, valueIdr, capitalIdr);
    accumulateBucket(byPlatform, asset.platform.name, valueIdr, capitalIdr);
  }

  let totalRealizedPnlIdr = 0;
  let totalDividendIdr = 0;

  for (const trx of transactions) {
    const rate = trx.asset.currency === 'USD' ? usdToIdrRate : 1;
    const pnl = Number(trx.realizedPnl ?? 0) * rate;
    totalRealizedPnlIdr += pnl;

    if (trx.type === 'DIVIDEN') {
      totalDividendIdr += pnl;
    }
  }

  return {
    usdToIdrRate,
    totalCapitalIdr,
    totalMarketValueIdr,
    totalUnrealizedPnlIdr: totalMarketValueIdr - totalCapitalIdr,
    totalRealizedPnlIdr,
    totalDividendIdr,
    allocationByCategory: Object.values(byCategory),
    allocationByPlatform: Object.values(byPlatform),
  };
};

const getExportRows = async (
  userId: string
): Promise<{
  assetRows: AssetReportRow[];
  transactionRows: TransactionReportRow[];
}> => {
  const [assets, transactions] = await fetchPortfolioData(userId);

  const assetRows: AssetReportRow[] = assets.map((a) => {
    const units = Number(a.totalUnits);
    const currentPrice = Number(a.currentPrice);
    const capital = Number(a.totalCapital);
    const marketValue = units * currentPrice;

    return {
      ticker: a.ticker,
      name: a.name,
      category: a.category.name,
      platform: a.platform.name,
      currency: a.currency,
      totalUnits: units,
      averagePrice: Number(a.averagePrice),
      currentPrice,
      totalCapital: capital,
      marketValue,
      unrealizedPnl: marketValue - capital,
    };
  });

  const transactionRows: TransactionReportRow[] = transactions.map((t) => ({
    date: formatDateISO(t.date),
    type: t.type,
    ticker: t.asset.ticker,
    platform: t.platform.name,
    units: Number(t.units),
    price: Number(t.price),
    fee: Number(t.fee),
    totalAmount: Number(t.totalAmount),
    realizedPnl: t.realizedPnl ? Number(t.realizedPnl) : 0,
    notes: t.notes ?? '-',
  }));

  return { assetRows, transactionRows };
};

export const generatePortfolioExcel = async (
  userId: string
): Promise<Buffer> => {
  const { assetRows, transactionRows } = await getExportRows(userId);
  return buildPortfolioWorkbook(assetRows, transactionRows);
};

export const generatePortfolioCsv = async (userId: string): Promise<Buffer> => {
  const { assetRows, transactionRows } = await getExportRows(userId);
  return buildPortfolioCsv(assetRows, transactionRows);
};