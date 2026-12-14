"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import type {
	ConvertIpoFormValues,
	IpoFormValues,
	IpoTrackerItem,
} from "@/types/ipo.type";
import type { SelectOptionItem } from "@/types/transaction.type";
import {
	convertIpoInDb,
	createIpoInDb,
	getIposFromDb,
	updateIpoInDb,
} from "@/services/ipo.service";
import { getCategoriesFromDb } from "@/services/category.service";
import { getPlatformsFromDb } from "@/services/platform.service";

export function useIpos() {
	const [ipos, setIpos] = useState<IpoTrackerItem[]>([]);
	const [categories, setCategories] = useState<SelectOptionItem[]>([]);
	const [platforms, setPlatforms] = useState<SelectOptionItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [statusFilter, setStatusFilter] = useState<string>("ALL");
	const [errorModal, setErrorModal] = useState<string | null>(null);

	const refreshIpos = useCallback(async () => {
		const latest = await getIposFromDb();
		setIpos(latest);
	}, []);

	useEffect(() => {
		let cancelled = false;

		async function loadInitial() {
			try {
				const [ipoList, catList, platList] = await Promise.all([
					getIposFromDb(),
					getCategoriesFromDb(),
					getPlatformsFromDb(),
				]);
				if (!cancelled) {
					setIpos(ipoList);
					setCategories(catList.map((c) => ({ id: c.id, name: c.name })));
					setPlatforms(platList.map((p) => ({ id: p.id, name: p.name })));
				}
			} catch (err) {
				if (!cancelled) {
					setErrorModal(
						err instanceof Error ? err.message : "Gagal memuat data e-IPO",
					);
				}
			} finally {
				if (!cancelled) setIsLoading(false);
			}
		}

		void loadInitial();
		return () => {
			cancelled = true;
		};
	}, []);

	const saveIpo = async (values: IpoFormValues, editingId?: string) => {
		const offerPrice = Number(values.offerPrice.replace(",", "."));
		if (Number.isNaN(offerPrice) || offerPrice <= 0) {
			throw new Error("Harga penawaran wajib lebih dari 0");
		}

		const parsedFinal = values.finalPrice.trim()
			? Number(values.finalPrice.replace(",", "."))
			: null;
		if (
			parsedFinal !== null &&
			(Number.isNaN(parsedFinal) || parsedFinal <= 0)
		) {
			throw new Error("Harga final IPO harus lebih dari 0");
		}

		const orderedLots = Math.max(
			0,
			Math.floor(Number(values.orderedLots) || 0),
		);
		const allottedLots = Math.max(
			0,
			Math.floor(Number(values.allottedLots) || 0),
		);

		if (allottedLots > orderedLots) {
			throw new Error("Lot penjatahan tidak boleh melebihi lot pesanan");
		}

		const trimmedNotes = values.notes.trim();

		const payload = {
			...(values.platformId ? { platformId: values.platformId } : {}),
			companyName: values.companyName.trim(),
			ticker: values.ticker.trim().toUpperCase(),
			offerPrice,
			finalPrice: parsedFinal,
			...(values.offerStartDate
				? { offerStartDate: values.offerStartDate }
				: {}),
			...(values.offerEndDate ? { offerEndDate: values.offerEndDate } : {}),
			...(values.listingDate ? { listingDate: values.listingDate } : {}),
			status: values.status,
			orderedLots,
			allottedLots,
			notes: trimmedNotes ? trimmedNotes : null,
		};

		if (editingId) {
			await updateIpoInDb(editingId, payload);
		} else {
			await createIpoInDb(payload);
		}
		await refreshIpos();
	};

	const convertIpo = async (ipoId: string, values: ConvertIpoFormValues) => {
		const fee = Math.max(0, Number(values.fee.replace(",", ".")) || 0);
		let sellPrice: number | undefined;
		let sellFee: number | undefined;

		if (values.isSold) {
			const parsedSell = Number(values.sellPrice.replace(",", "."));
			if (Number.isNaN(parsedSell) || parsedSell <= 0) {
				throw new Error("Harga jual wajib diisi dan lebih dari 0");
			}
			sellPrice = parsedSell;
			sellFee = Math.max(0, Number(values.sellFee.replace(",", ".")) || 0);
		}

		await convertIpoInDb(ipoId, {
			categoryId: values.categoryId,
			...(values.platformId ? { platformId: values.platformId } : {}),
			fee,
			...(values.transactionDate
				? { transactionDate: values.transactionDate }
				: {}),
			...(values.isSold
				? {
					isSold: true,
					sellPrice,
					sellFee,
					sellDate: values.sellDate || values.transactionDate,
				}
				: {}),
		});
		await refreshIpos();
	};

	const filteredIpos = useMemo(
		() =>
			statusFilter === "ALL"
				? ipos
				: ipos.filter((item) => item.status === statusFilter),
		[ipos, statusFilter],
	);

	const summary = useMemo(() => {
		const totalOrderedIdr = ipos.reduce((s, i) => s + i.orderedAmount, 0);
		const totalAllottedIdr = ipos.reduce((s, i) => s + i.realizedAmount, 0);
		const totalRefundIdr = ipos.reduce((s, i) => s + i.refundAmount, 0);
		const realizedItems = ipos.filter((i) => i.realizedPnl !== null);
		const totalRealizedPnl = realizedItems.reduce(
			(s, i) => s + (i.realizedPnl ?? 0),
			0,
		);

		return {
			totalOrderedIdr,
			totalAllottedIdr,
			totalRefundIdr,
			totalRealizedPnl,
			realizedCount: realizedItems.length,
		};
	}, [ipos]);

	return {
		ipos,
		filteredIpos,
		categories,
		platforms,
		isLoading,
		statusFilter,
		setStatusFilter,
		summary,
		errorModal,
		setErrorModal,
		saveIpo,
		convertIpo,
	};
}