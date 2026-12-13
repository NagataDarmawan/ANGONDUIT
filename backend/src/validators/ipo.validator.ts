import { z } from "zod";

const ipoStatusEnum = z.enum([
	"DIPANTAU",
	"MASA_PENAWARAN",
	"SUDAH_PESAN",
	"MENDAPAT_PENJATAHAN",
	"TIDAK_MENDAPAT",
	"LISTING",
	"SELESAI",
]);

export const createIpoSchema = z.object({
	platformId: z.string().uuid("ID platform tidak valid").optional(),
	companyName: z.string().min(1, "Nama perusahaan wajib diisi").max(150),
	ticker: z.string().min(1, "Kode ticker wajib diisi").max(20).toUpperCase(),
	offerPrice: z.number().positive("Harga penawaran wajib lebih dari 0"),
	finalPrice: z
		.number()
		.positive("Harga final wajib lebih dari 0")
		.nullable()
		.optional(),
	offerStartDate: z.coerce.date().optional(),
	offerEndDate: z.coerce.date().optional(),
	listingDate: z.coerce.date().optional(),
	status: ipoStatusEnum.default("DIPANTAU"),
	orderedLots: z.number().int().nonnegative().default(0),
	allottedLots: z.number().int().nonnegative().default(0),
	listingPrice: z.number().nonnegative().optional(),
	soldPrice: z
		.number()
		.positive("Harga jual realisasi wajib lebih dari 0")
		.nullable()
		.optional(),
	soldFee: z.number().nonnegative().default(0),
	notes: z.string().max(255).nullable().optional(),
});

export const updateIpoSchema = createIpoSchema.partial();

export const convertIpoSchema = z.object({
	categoryId: z.string().uuid("ID kategori aset wajib valid"),
	platformId: z.string().uuid("ID platform wajib valid").optional(),
	fee: z.number().nonnegative().default(0),
	transactionDate: z.coerce.date().default(() => new Date()),
});

export type CreateIpoInput = z.infer<typeof createIpoSchema>;
export type UpdateIpoInput = z.infer<typeof updateIpoSchema>;
export type ConvertIpoInput = z.infer<typeof convertIpoSchema>;
