import { prisma } from "../config/prisma.js";

interface ExchangeRateResponse {
	result: string;
	rates?: {
		IDR?: number;
	};
}

const fetchLiveUsdToIdrRate = async (): Promise<number | null> => {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 8000);

	try {
		const response = await fetch("https://open.er-api.com/v6/latest/USD", {
			signal: controller.signal,
		});
		if (!response.ok) return null;

		const data = (await response.json()) as ExchangeRateResponse;
		const liveRate = data.rates?.IDR;

		if (
			typeof liveRate === "number" &&
			Number.isFinite(liveRate) &&
			liveRate > 0
		) {
			return Math.round(liveRate * 100) / 100;
		}
		return null;
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
	}
};

export const syncUsdToIdrRate = async (userId: string): Promise<number> => {
	const user = await prisma.user.findUnique({
		where: { id: userId },
		select: { usdToIdrRate: true },
	});

	if (!user) return 16000;

	const savedRate = Number(user.usdToIdrRate);
	if (Number.isFinite(savedRate) && savedRate > 0) {
		return savedRate;
	}

	const liveRate = await fetchLiveUsdToIdrRate();
	if (liveRate !== null) {
		await prisma.user.update({
			where: { id: userId },
			data: { usdToIdrRate: liveRate },
		});
		return liveRate;
	}

	return 16000;
};
