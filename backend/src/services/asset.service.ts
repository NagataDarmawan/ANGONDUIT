import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/error.middleware.js';
import type {
  CreateAssetInput,
  UpdateAssetInput,
} from '../validators/asset.validator.js';
import { syncUsdToIdrRate } from '../helpers/currency.helper.js';
import type { AssetCurrency, AssetWithMetrics } from '../types/asset.type.js';
import {
  fetchAssetMarketPrice,
  resolveMarketSource,
} from '../providers/market-price.provider.js';

const assertUserAssetExists = async (userId: string, assetId: string) => {
  const asset = await prisma.asset.findFirst({
    where: { id: assetId, userId },
  });

  if (!asset) {
    throw new AppError('Aset tidak ditemukan', 404);
  }

  return asset;
};

const validateAssetRelations = async (
  userId: string,
  platformId?: string,
  categoryId?: string
) => {
  const [platform, category] = await Promise.all([
    platformId
      ? prisma.platform.findFirst({ where: { id: platformId, userId } })
      : Promise.resolve(true),
    categoryId
      ? prisma.assetCategory.findFirst({ where: { id: categoryId, userId } })
      : Promise.resolve(true),
  ]);

  if (!platform) throw new AppError('Platform tidak ditemukan', 404);
  if (!category) throw new AppError('Kategori tidak ditemukan', 404);

  return { platform, category };
};

export const getAllAssets = async (
  userId: string
): Promise<AssetWithMetrics[]> => {
  const usdToIdrRate = await syncUsdToIdrRate(userId);

  const assets = await prisma.asset.findMany({
    where: { userId },
    include: {
      platform: { select: { id: true, name: true, type: true } },
      category: { select: { id: true, name: true } },
      transactions: {
        select: { realizedPnl: true },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return assets.map((asset) => {
    const units = Number(asset.totalUnits);
    const avgPrice = Number(asset.averagePrice);
    const currentPrice = Number(asset.currentPrice);
    const capital = Number(asset.totalCapital);

    const realizedPnl = asset.transactions.reduce(
      (sum, trx) => sum + Number(trx.realizedPnl ?? 0),
      0
    );

    const marketValue = units * currentPrice;
    const unrealizedPnl = marketValue - capital;
    const rate = asset.currency === 'USD' ? usdToIdrRate : 1;

    const { transactions: _transactions, ...assetData } = asset;

    return {
      ...assetData,
      currency: asset.currency as AssetCurrency,
      totalUnits: units,
      averagePrice: avgPrice,
      currentPrice,
      totalCapital: capital,
      realizedPnl,
      marketValue,
      unrealizedPnl,
      marketValueInIdr: marketValue * rate,
      capitalInIdr: capital * rate,
    };
  });
};

export const getAssetById = async (userId: string, assetId: string) => {
  const asset = await prisma.asset.findFirst({
    where: { id: assetId, userId },
    include: {
      platform: true,
      category: true,
      transactions: {
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      },
    },
  });

  if (!asset) {
    throw new AppError('Aset tidak ditemukan', 404);
  }

  return asset;
};

export const createAsset = async (userId: string, data: CreateAssetInput) => {
  const { platform } = await validateAssetRelations(
    userId,
    data.platformId,
    data.categoryId
  );

  const platformName =
    typeof platform === 'object' && platform !== null ? platform.name : '';

  const existing = await prisma.asset.findUnique({
    where: {
      userId_platformId_ticker: {
        userId,
        platformId: data.platformId,
        ticker: data.ticker,
      },
    },
  });

  if (existing) {
    throw new AppError(
      `Aset ${data.ticker} sudah terdaftar di platform ${platformName}`,
      400
    );
  }

  return prisma.asset.create({
    data: {
      userId,
      platformId: data.platformId,
      categoryId: data.categoryId,
      ticker: data.ticker,
      name: data.name,
      currency: data.currency,
      currentPrice: data.currentPrice ?? 0,
      ...(data.currentPrice !== undefined
        ? { priceUpdatedAt: new Date() }
        : {}),
    },
    include: {
      platform: { select: { id: true, name: true } },
      category: { select: { id: true, name: true } },
    },
  });
};

export const updateAsset = async (
  userId: string,
  assetId: string,
  data: UpdateAssetInput
) => {
  await assertUserAssetExists(userId, assetId);
  await validateAssetRelations(userId, data.platformId, data.categoryId);

  return prisma.asset.update({
    where: { id: assetId },
    data: {
      ...(data.platformId !== undefined ? { platformId: data.platformId } : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.ticker !== undefined ? { ticker: data.ticker } : {}),
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.currency !== undefined ? { currency: data.currency } : {}),
      ...(data.currentPrice !== undefined
        ? { currentPrice: data.currentPrice, priceUpdatedAt: new Date() }
        : {}),
    },
  });
};

export const deleteAsset = async (userId: string, assetId: string) => {
  await assertUserAssetExists(userId, assetId);
  await prisma.asset.delete({ where: { id: assetId } });
};

export const syncMarketPrices = async (userId: string) => {
  const [usdToIdrRate, assets] = await Promise.all([
    syncUsdToIdrRate(userId),
    prisma.asset.findMany({
      where: { userId },
      include: { category: { select: { name: true } } },
    }),
  ]);

  const now = new Date();
  let updatedCount = 0;
  let skippedCount = 0;
  const failedTickers: string[] = [];

  for (const asset of assets) {
    const source = resolveMarketSource(asset.category.name);
    if (!source) {
      skippedCount++;
      continue;
    }

    const latestPrice = await fetchAssetMarketPrice({
      ticker: asset.ticker,
      categoryName: asset.category.name,
      assetCurrency: asset.currency,
      usdToIdrRate,
    });

    if (latestPrice === null) {
      failedTickers.push(asset.ticker);
      continue;
    }

    await prisma.asset.update({
      where: { id: asset.id },
      data: {
        currentPrice: latestPrice,
        priceUpdatedAt: now,
      },
    });
    updatedCount++;
  }

  return {
    updatedCount,
    skippedCount,
    failedTickers,
    syncedAt: now,
  };
};