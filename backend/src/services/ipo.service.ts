import type { IpoStatus } from "../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/error.middleware.js";
import type {
	CreateIpoInput,
	UpdateIpoInput,
	ConvertIpoInput,
} from "../validators/ipo.validator.js";
import type {
	IpoTrackerWithMetrics,
	IpoTrackingStatus,
} from "../types/ipo.type.js";

const SHARES_PER_LOT = 100;

function resolveEffectivePrice(
	offerPrice: number,
	finalPrice: number | null,
): number {
	return finalPrice !== null && finalPrice > 0 ? finalPrice : offerPrice;
}

function buildOptionalIpoFields(data: UpdateIpoInput) {
	return {
		...(data.platformId !== undefined ? { platformId: data.platformId } : {}),
		...(data.finalPrice !== undefined ? { finalPrice: data.finalPrice } : {}),
		...(data.offerStartDate !== undefined
			? { offerStartDate: data.offerStartDate }
			: {}),
		...(data.offerEndDate !== undefined
			? { offerEndDate: data.offerEndDate }
			: {}),
		...(data.listingDate !== undefined
			? { listingDate: data.listingDate }
			: {}),
		...(data.listingPrice !== undefined
			? { listingPrice: data.listingPrice }
			: {}),
		...(data.soldPrice !== undefined ? { soldPrice: data.soldPrice } : {}),
		...(data.soldFee !== undefined ? { soldFee: data.soldFee } : {}),
		...(data.notes !== undefined ? { notes: data.notes } : {}),
	};
}

export const getAllIpos = async (
	userId: string,
): Promise<IpoTrackerWithMetrics[]> => {
	const ipos = await prisma.ipoTracker.findMany({
		where: { userId },
		include: {
			platform: { select: { id: true, name: true } },
			convertedAsset: {
				select: {
					id: true,
					ticker: true,
					name: true,
					transactions: {
						where: { type: "JUAL" },
						select: { realizedPnl: true },
					},
				},
			},
		},
		orderBy: { createdAt: "desc" },
	});

	return ipos.map((ipo) => {
		const offerPrice = Number(ipo.offerPrice);
		const finalPrice = ipo.finalPrice ? Number(ipo.finalPrice) : null;
		const orderedAmount = Number(ipo.orderedAmount);
		const realizedAmount = Number(ipo.realizedAmount);
		const listingPrice = ipo.listingPrice ? Number(ipo.listingPrice) : null;
		const soldPrice = ipo.soldPrice ? Number(ipo.soldPrice) : null;
		const soldFee = Number(ipo.soldFee);
		const allottedShares = ipo.allottedLots * SHARES_PER_LOT;

		let realizedPnl: number | null = null;
		if (ipo.isConverted && ipo.convertedAsset) {
			const sellTrx = ipo.convertedAsset.transactions.filter(
				(t) => t.realizedPnl !== null,
			);
			if (sellTrx.length > 0) {
				realizedPnl = sellTrx.reduce(
					(sum, t) => sum + Number(t.realizedPnl),
					0,
				);
			}
		} else if (ipo.allottedLots > 0 && soldPrice !== null && soldPrice > 0) {
			realizedPnl = soldPrice * allottedShares - soldFee - realizedAmount;
		}

		const hasValidListing =
			ipo.allottedLots > 0 && listingPrice !== null && listingPrice > 0;
		const potentialValue = hasValidListing
			? allottedShares * listingPrice
			: null;
		const potentialPnl =
			potentialValue !== null ? potentialValue - realizedAmount : null;

		const { convertedAsset, ...rest } = ipo;

		return {
			...rest,
			convertedAsset: convertedAsset
				? {
						id: convertedAsset.id,
						ticker: convertedAsset.ticker,
						name: convertedAsset.name,
					}
				: null,
			status: ipo.status as IpoTrackingStatus,
			offerPrice,
			finalPrice,
			orderedAmount,
			realizedAmount,
			listingPrice,
			soldPrice,
			soldFee,
			allottedShares,
			potentialValue,
			potentialPnl,
			realizedPnl,
		};
	});
};

export const createIpo = async (userId: string, data: CreateIpoInput) => {
	const finalPrice = data.finalPrice ?? null;
	const effectivePrice = resolveEffectivePrice(data.offerPrice, finalPrice);
	const orderedAmount = data.orderedLots * SHARES_PER_LOT * data.offerPrice;
	const realizedAmount = data.allottedLots * SHARES_PER_LOT * effectivePrice;

	return prisma.ipoTracker.create({
		data: {
			userId,
			companyName: data.companyName,
			ticker: data.ticker,
			offerPrice: data.offerPrice,
			status: data.status as IpoStatus,
			orderedLots: data.orderedLots,
			allottedLots: data.allottedLots,
			orderedAmount,
			realizedAmount,
			...buildOptionalIpoFields(data),
		},
	});
};

export const updateIpo = async (
	userId: string,
	ipoId: string,
	data: UpdateIpoInput,
) => {
	const existing = await prisma.ipoTracker.findFirst({
		where: { id: ipoId, userId },
	});

	if (!existing) {
		throw new AppError("Data IPO tidak ditemukan", 404);
	}

	const offerPrice = data.offerPrice ?? Number(existing.offerPrice);
	const finalPrice =
		data.finalPrice !== undefined
			? data.finalPrice
			: existing.finalPrice
				? Number(existing.finalPrice)
				: null;
	const orderedLots = data.orderedLots ?? existing.orderedLots;
	const allottedLots = data.allottedLots ?? existing.allottedLots;

	const effectivePrice = resolveEffectivePrice(offerPrice, finalPrice);
	const orderedAmount = orderedLots * SHARES_PER_LOT * offerPrice;
	const realizedAmount = allottedLots * SHARES_PER_LOT * effectivePrice;

	return prisma.ipoTracker.update({
		where: { id: ipoId },
		data: {
			...(data.companyName !== undefined
				? { companyName: data.companyName }
				: {}),
			...(data.ticker !== undefined ? { ticker: data.ticker } : {}),
			offerPrice,
			...(data.status !== undefined
				? { status: data.status as IpoStatus }
				: {}),
			orderedLots,
			allottedLots,
			orderedAmount,
			realizedAmount,
			...buildOptionalIpoFields(data),
		},
	});
};

export const convertIpoToAsset = async (
	userId: string,
	ipoId: string,
	data: ConvertIpoInput,
) => {
	const ipo = await prisma.ipoTracker.findFirst({
		where: { id: ipoId, userId },
	});

	if (!ipo) throw new AppError("Data IPO tidak ditemukan", 404);
	if (ipo.isConverted) {
		throw new AppError(
			"Hasil penjatahan IPO ini sudah pernah dikonversi ke Aset",
			400,
		);
	}
	if (ipo.allottedLots <= 0) {
		throw new AppError(
			"Jumlah lot penjatahan harus lebih dari 0 untuk dikonversi",
			400,
		);
	}

	const targetPlatformId = data.platformId ?? ipo.platformId;
	if (!targetPlatformId) {
		throw new AppError(
			"Platform wajib dipilih untuk mengonversi IPO ke Aset",
			400,
		);
	}

	const units = ipo.allottedLots * SHARES_PER_LOT;
	const price = resolveEffectivePrice(
		Number(ipo.offerPrice),
		ipo.finalPrice ? Number(ipo.finalPrice) : null,
	);
	const totalAmount = units * price + data.fee;

	return prisma.$transaction(async (tx) => {
		let asset = await tx.asset.findUnique({
			where: {
				userId_platformId_ticker: {
					userId,
					platformId: targetPlatformId,
					ticker: ipo.ticker,
				},
			},
		});

		if (!asset) {
			asset = await tx.asset.create({
				data: {
					userId,
					platformId: targetPlatformId,
					categoryId: data.categoryId,
					ticker: ipo.ticker,
					name: ipo.companyName,
					currency: "IDR",
					currentPrice: ipo.listingPrice ?? price,
				},
			});
		}

		await tx.transaction.create({
			data: {
				userId,
				assetId: asset.id,
				platformId: targetPlatformId,
				type: "BELI",
				date: data.transactionDate,
				units,
				price,
				fee: data.fee,
				totalAmount,
				notes: `Konversi penjatahan IPO ${ipo.ticker} (${ipo.allottedLots} lot @ Rp ${price})`,
			},
		});

		const allTrx = await tx.transaction.findMany({
			where: { assetId: asset.id },
			orderBy: [{ date: "asc" }, { createdAt: "asc" }],
		});

		let totalUnits = 0;
		let totalCapital = 0;
		for (const t of allTrx) {
			if (t.type === "BELI") {
				totalUnits += Number(t.units);
				totalCapital += Number(t.units) * Number(t.price) + Number(t.fee);
			}
		}

		await tx.asset.update({
			where: { id: asset.id },
			data: {
				totalUnits,
				totalCapital,
				averagePrice: totalUnits > 0 ? totalCapital / totalUnits : 0,
			},
		});

		return tx.ipoTracker.update({
			where: { id: ipo.id },
			data: {
				isConverted: true,
				convertedAssetId: asset.id,
				status: "LISTING",
			},
		});
	});
};

export const deleteIpo = async (userId: string, ipoId: string) => {
	const existing = await prisma.ipoTracker.findFirst({
		where: { id: ipoId, userId },
	});

	if (!existing) throw new AppError("Data IPO tidak ditemukan", 404);

	await prisma.ipoTracker.delete({ where: { id: ipoId } });
};
