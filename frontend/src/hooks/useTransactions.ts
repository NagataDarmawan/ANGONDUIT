'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import type { AssetItem, TransactionActionType } from '@/types/asset.type';
import type {
  OrderTicketSubmitValues,
  TransactionItem,
} from '@/types/transaction.type';
import { getAssetsFromDb } from '@/services/asset.service';
import {
  deleteTransactionInDb,
  getTransactionsFromDb,
  updateTransactionInDb,
} from '@/services/transaction.service';
import { parseDecimalInput } from '@/utils/number.util';

export function useTransactions(initialAssetId?: string) {
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedType, setSelectedType] = useState<
    'ALL' | TransactionActionType
  >('ALL');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(
    initialAssetId || 'ALL'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const refreshTransactions = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [txData, assetData] = await Promise.all([
        getTransactionsFromDb(),
        getAssetsFromDb(),
      ]);
      setTransactions(txData);
      setAssets(assetData);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal memuat riwayat transaksi'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshTransactions();
  }, [refreshTransactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchType = selectedType === 'ALL' || tx.type === selectedType;
      const matchAsset =
        selectedAssetId === 'ALL' || tx.assetId === selectedAssetId;
      const matchSearch =
        !q ||
        tx.asset.ticker.toLowerCase().includes(q) ||
        tx.asset.name.toLowerCase().includes(q) ||
        tx.platform.name.toLowerCase().includes(q) ||
        (tx.notes ?? '').toLowerCase().includes(q);
      return matchType && matchAsset && matchSearch;
    });
  }, [transactions, selectedType, selectedAssetId, searchQuery]);

  const saveTransaction = async (
    values: OrderTicketSubmitValues,
    editingId?: string
  ) => {
    if (!editingId) {
      throw new Error('ID transaksi wajib ada untuk pembaruan mutasi');
    }

    const parsedUnits = parseDecimalInput(values.units);
    const parsedPrice = parseDecimalInput(values.price);
    const parsedFee = values.fee.trim() ? parseDecimalInput(values.fee) : 0;

    await updateTransactionInDb(editingId, {
      assetId: values.assetId,
      type: values.type,
      date: new Date(values.date).toISOString(),
      units: parsedUnits,
      price: parsedPrice,
      fee: parsedFee,
      ...(values.notes.trim() ? { notes: values.notes.trim() } : {}),
    });

    await refreshTransactions();
  };

  const deleteTransaction = async (transactionId: string) => {
    await deleteTransactionInDb(transactionId);
    await refreshTransactions();
  };

  return {
    transactions: filteredTransactions,
    allTransactions: transactions,
    assets,
    isLoading,
    errorMessage,
    selectedType,
    setSelectedType,
    selectedAssetId,
    setSelectedAssetId,
    searchQuery,
    setSearchQuery,
    refreshTransactions,
    saveTransaction,
    deleteTransaction,
  };
}