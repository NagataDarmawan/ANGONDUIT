import type { TransactionType } from '../generated/prisma/client.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/error.middleware.js';
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../validators/transaction.validator.js';

type PrismaTx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

const assertUserTransactionExists = async (
  userId: string,
  transactionId: string
) => {
  const existing = await prisma.transaction.findFirst({
    where: { id: transactionId, userId },
  });

  if (!existing) {
    throw new AppError('Transaksi tidak ditemukan', 404);
  }

  return existing;
};

/**
 * Menghitung ulang saldo (totalUnits, averagePrice, totalCapital) pada Asset
 * serta memperbarui nilai realizedPnl pada tiap transaksi JUAL / DIVIDEN.
 */
const recalculateAssetMetrics = async (tx: PrismaTx, assetId: string) => {
  const transactions = await tx.transaction.findMany({
    where: { assetId },
    orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
  });

  let totalUnits = 0;
  let totalCapital = 0;
  let averagePrice = 0;
  let lastMarketPrice = 0;

  const normalizeZeroBalance = () => {
    if (totalUnits <= 1e-8) {
      totalUnits = 0;
      totalCapital = 0;
      averagePrice = 0;
    }
  };

  for (const item of transactions) {
    const units = Number(item.units);
    const price = Number(item.price);
    const fee = Number(item.fee);
    const amount = Number(item.totalAmount);

    switch (item.type) {
      case 'BELI': {
        const buyCost = units * price + fee;
        totalUnits += units;
        totalCapital += buyCost;
        averagePrice = totalUnits > 0 ? totalCapital / totalUnits : 0;
        lastMarketPrice = price;
        break;
      }

      case 'JUAL': {
        if (units > totalUnits + 1e-8) {
          throw new AppError(
            `Jumlah jual (${units}) melebihi saldo unit tersedia (${totalUnits})`,
            400
          );
        }

        const netProceeds = units * price - fee;
        const costBasisSold = units * averagePrice;
        const realizedPnl = netProceeds - costBasisSold;

        await tx.transaction.update({
          where: { id: item.id },
          data: { realizedPnl },
        });

        totalUnits -= units;
        totalCapital -= costBasisSold;
        normalizeZeroBalance();
        lastMarketPrice = price;
        break;
      }

      case 'DIVIDEN': {
        const netDividend = amount - fee;
        await tx.transaction.update({
          where: { id: item.id },
          data: { realizedPnl: netDividend },
        });
        break;
      }

      case 'DEPOSIT': {
        totalUnits += amount;
        totalCapital += amount;
        averagePrice = 1;
        lastMarketPrice = 1;
        break;
      }

      case 'PENARIKAN': {
        if (amount > totalUnits + 1e-8) {
          throw new AppError('Saldo tidak mencukupi untuk penarikan', 400);
        }
        totalUnits -= amount;
        totalCapital -= amount;
        normalizeZeroBalance();
        break;
      }

      case 'PENYESUAIAN': {
        totalUnits = units;
        if (price > 0) {
          totalCapital = units * price;
          averagePrice = price;
        } else {
          averagePrice = totalUnits > 0 ? totalCapital / totalUnits : 0;
        }
        break;
      }
    }
  }

  const currentAsset = await tx.asset.findUnique({ where: { id: assetId } });
  const existingCurrentPrice = Number(currentAsset?.currentPrice ?? 0);

  await tx.asset.update({
    where: { id: assetId },
    data: {
      totalUnits,
      averagePrice,
      totalCapital,
      currentPrice:
        existingCurrentPrice === 0 && lastMarketPrice > 0
          ? lastMarketPrice
          : existingCurrentPrice,
    },
  });
};

export const getAllTransactions = async (userId: string, assetId?: string) => {
  return prisma.transaction.findMany({
    where: {
      userId,
      ...(assetId ? { assetId } : {}),
    },
    include: {
      asset: {
        select: {
          id: true,
          ticker: true,
          name: true,
          currency: true,
        },
      },
      platform: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
  });
};

export const createTransaction = async (
  userId: string,
  data: CreateTransactionInput
) => {
  const asset = await prisma.asset.findFirst({
    where: { id: data.assetId, userId },
  });

  if (!asset) {
    throw new AppError('Aset tidak ditemukan', 404);
  }

  const computedTotal =
    data.totalAmount ??
    (data.type === 'BELI'
      ? data.units * data.price + data.fee
      : data.type === 'JUAL'
        ? data.units * data.price - data.fee
        : data.type === 'DIVIDEN'
          ? data.price - data.fee
          : data.units * data.price);

  if (computedTotal <= 0 && data.type !== 'PENYESUAIAN') {
    throw new AppError('Total nominal transaksi harus lebih dari 0', 400);
  }

  return prisma.$transaction(async (tx) => {
    const transaction = await tx.transaction.create({
      data: {
        userId,
        assetId: data.assetId,
        platformId: asset.platformId,
        type: data.type as TransactionType,
        date: data.date,
        units: data.units,
        price: data.price,
        fee: data.fee,
        totalAmount: computedTotal,
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
      },
    });

    await recalculateAssetMetrics(tx, data.assetId);

    return tx.transaction.findUnique({ where: { id: transaction.id } });
  });
};

export const updateTransaction = async (
  userId: string,
  transactionId: string,
  data: UpdateTransactionInput
) => {
  const existing = await assertUserTransactionExists(userId, transactionId);

  return prisma.$transaction(async (tx) => {
    let targetPlatformId = existing.platformId;

    if (data.assetId && data.assetId !== existing.assetId) {
      const targetAsset = await tx.asset.findFirst({
        where: { id: data.assetId, userId },
      });
      if (!targetAsset) throw new AppError('Aset tujuan tidak ditemukan', 404);
      targetPlatformId = targetAsset.platformId;
    }

    const updated = await tx.transaction.update({
      where: { id: transactionId },
      data: {
        ...(data.assetId !== undefined
          ? { assetId: data.assetId, platformId: targetPlatformId }
          : {}),
        ...(data.type !== undefined
          ? { type: data.type as TransactionType }
          : {}),
        ...(data.date !== undefined ? { date: data.date } : {}),
        ...(data.units !== undefined ? { units: data.units } : {}),
        ...(data.price !== undefined ? { price: data.price } : {}),
        ...(data.fee !== undefined ? { fee: data.fee } : {}),
        ...(data.totalAmount !== undefined
          ? { totalAmount: data.totalAmount }
          : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
      },
    });

    await recalculateAssetMetrics(tx, existing.assetId);
    if (data.assetId && data.assetId !== existing.assetId) {
      await recalculateAssetMetrics(tx, data.assetId);
    }

    return updated;
  });
};

export const deleteTransaction = async (
  userId: string,
  transactionId: string
) => {
  const existing = await assertUserTransactionExists(userId, transactionId);

  await prisma.$transaction(async (tx) => {
    await tx.transaction.delete({ where: { id: transactionId } });
    await recalculateAssetMetrics(tx, existing.assetId);
  });
};