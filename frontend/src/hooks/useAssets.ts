'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import type {
  AssetFormValues,
  AssetItem,
  AssetWithValuation,
  PortfolioSummary,
} from '@/types/asset.type';
import type {
  AssetCategoryItem,
  AssetPlatformItem,
} from '@/types/settings.type';
import {
  createAssetInDb,
  getAssetsFromDb,
  syncAssetPricesInDb,
  type SyncMarketPricesResult,
  updateAssetInDb,
} from '@/services/asset.service';
import { createTransactionInDb } from '@/services/transaction.service';
import { getCategoriesFromDb } from '@/services/category.service';
import { getPlatformsFromDb } from '@/services/platform.service';
import { useCurrencySettings } from '@/hooks/useCurrencySettings';
import {
  calculatePortfolioAssets,
  summarizePortfolio,
} from '@/utils/portfolio-calculator.util';
import { isIdxStockAsset, toRawUnits } from '@/utils/asset-unit.util';
import { parseDecimalInput } from '@/utils/number.util';

export function useAssets() {
  const currencySettings = useCurrencySettings();

  const [rawAssets, setRawAssets] = useState<AssetItem[]>([]);
  const [categories, setCategories] = useState<AssetCategoryItem[]>([]);
  const [platforms, setPlatforms] = useState<AssetPlatformItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const refreshPortfolio = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [assetsData, catData, pltData] = await Promise.all([
        getAssetsFromDb(),
        getCategoriesFromDb(),
        getPlatformsFromDb(),
      ]);

      setRawAssets(assetsData);
      setCategories(catData);
      setPlatforms(pltData);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal memuat data portofolio'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshPortfolio();
  }, [refreshPortfolio]);

  const activeAssetsWithValuation: AssetWithValuation[] = useMemo(() => {
    const rate = currencySettings.usdToIdrRate || 16250;
    const heldAssets = rawAssets.filter((asset) => asset.totalUnits > 0);
    return calculatePortfolioAssets(
      heldAssets,
      currencySettings.baseCurrency,
      rate
    );
  }, [rawAssets, currencySettings]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeAssetsWithValuation.filter((asset) => {
      const matchCat =
        selectedCategory === 'ALL' || asset.categoryId === selectedCategory;
      const matchSearch =
        !q ||
        asset.ticker.toLowerCase().includes(q) ||
        asset.name.toLowerCase().includes(q) ||
        asset.platformName.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [activeAssetsWithValuation, selectedCategory, searchQuery]);

  const summary: PortfolioSummary = useMemo(
    () => summarizePortfolio(activeAssetsWithValuation),
    [activeAssetsWithValuation]
  );

  const addOrUpdateAsset = async (
    values: AssetFormValues,
    editingId?: string
  ) => {
    const selectedCatName = categories.find(
      (c) => c.id === values.categoryId
    )?.name;
    const isLot = isIdxStockAsset(selectedCatName, values.currency);

    const parsedInitialQty = values.initialUnits?.trim()
      ? parseDecimalInput(values.initialUnits)
      : 0;

    if (
      !editingId &&
      isLot &&
      parsedInitialQty > 0 &&
      !Number.isInteger(parsedInitialQty)
    ) {
      throw new Error(
        'Jumlah lot awal Saham Indonesia harus berupa bilangan bulat.'
      );
    }

    const initialUnits =
      parsedInitialQty > 0 ? toRawUnits(parsedInitialQty, isLot) : 0;
    const initialPrice = values.initialPrice?.trim()
      ? parseDecimalInput(values.initialPrice)
      : 0;
    const initialFee = values.initialFee?.trim()
      ? parseDecimalInput(values.initialFee)
      : 0;

    if (!editingId && initialUnits > 0 && initialPrice <= 0) {
      throw new Error('Harga beli awal wajib diisi jika jumlah awal > 0.');
    }

    const explicitMarketPrice = values.currentPrice.trim()
      ? parseDecimalInput(values.currentPrice)
      : 0;
    const effectiveCurrentPrice =
      explicitMarketPrice > 0
        ? explicitMarketPrice
        : !editingId && initialPrice > 0
          ? initialPrice
          : 0;

    const payload = {
      ticker: values.ticker.trim().toUpperCase(),
      name: values.name.trim(),
      categoryId: values.categoryId,
      platformId: values.platformId,
      currency: values.currency,
      currentPrice: effectiveCurrentPrice,
    };

    if (editingId) {
      await updateAssetInDb(editingId, payload);
    } else {
      const created = await createAssetInDb(payload);
      if (initialUnits > 0 && initialPrice > 0) {
        await createTransactionInDb({
          assetId: created.id,
          type: 'BELI',
          date: new Date().toISOString().slice(0, 10),
          units: initialUnits,
          price: initialPrice,
          fee: Math.max(initialFee, 0),
          notes: 'Pembelian perdana',
        });
      }
    }

    await refreshPortfolio();
  };

  const updateMarketPrice = async (assetId: string, newPrice: number) => {
    if (Number.isNaN(newPrice) || newPrice < 0) return;
    await updateAssetInDb(assetId, { currentPrice: newPrice });
    await refreshPortfolio();
  };

  const syncMarketPrices = async (): Promise<SyncMarketPricesResult> => {
    setIsSyncing(true);
    try {
      const result = await syncAssetPricesInDb();
      await refreshPortfolio();
      return result;
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    assets: filteredAssets,
    allAssets: rawAssets,
    summary,
    currencySettings,
    categories,
    platforms,
    isLoading,
    isSyncing,
    errorMessage,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    refreshPortfolio,
    addOrUpdateAsset,
    updateMarketPrice,
    syncMarketPrices,
  };
}