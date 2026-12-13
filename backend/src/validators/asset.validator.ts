import { z } from "zod";

export const createAssetSchema = z.object({
	platformId: z.string().uuid("ID platform tidak valid"),
	categoryId: z.string().uuid("ID kategori tidak valid"),
	ticker: z
		.string()
		.trim()
		.min(1, "Kode/Ticker aset wajib diisi")
		.max(30)
		.toUpperCase(),
	name: z.string().trim().min(1, "Nama aset wajib diisi").max(100),
	currency: z.enum(["IDR", "USD"]).default("IDR"),
	currentPrice: z
		.number({ error: "Harga pasar wajib diisi angka valid" })
		.positive("Harga pasar/NAB harus lebih dari 0"),
});

export const updateAssetSchema = z.object({
	platformId: z.string().uuid("ID platform tidak valid").optional(),
	categoryId: z.string().uuid("ID kategori tidak valid").optional(),
	ticker: z.string().trim().min(1).max(30).toUpperCase().optional(),
	name: z.string().trim().min(1).max(100).optional(),
	currency: z.enum(["IDR", "USD"]).optional(),
	currentPrice: z
		.number({ error: "Harga pasar wajib diisi angka valid" })
		.positive("Harga pasar/NAB harus lebih dari 0")
		.optional(),
});

export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
