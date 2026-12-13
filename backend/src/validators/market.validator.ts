import { z } from "zod";

export const marketChartQuerySchema = z.object({
	ticker: z
		.string()
		.trim()
		.min(1, "Ticker wajib diisi")
		.max(20, "Ticker maksimal 20 karakter"),
	market: z.enum(["IDX", "US", "CRYPTO"]).optional().default("IDX"),
	range: z
		.enum(["1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y", "max"])
		.optional()
		.default("6mo"),
	interval: z
		.enum(["5m", "15m", "30m", "1h", "1d", "1wk", "1mo"])
		.optional()
		.default("1d"),
});

export type MarketChartQueryInput = z.infer<typeof marketChartQuerySchema>;
