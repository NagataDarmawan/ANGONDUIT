import { z } from "zod";
import type { TransactionType } from "../types/transaction.type.js";

const TRANSACTION_TYPES = [
	"BELI",
	"JUAL",
	"DIVIDEN",
	"DEPOSIT",
	"PENARIKAN",
	"PENYESUAIAN",
] as const satisfies readonly TransactionType[];

const transactionTypeEnum = z.enum(TRANSACTION_TYPES);

export const createTransactionSchema = z.object({
	assetId: z.string().uuid("ID aset tidak valid"),
	type: transactionTypeEnum,
	date: z.coerce.date().default(() => new Date()),
	units: z.number().nonnegative("Jumlah unit tidak boleh negatif").default(0),
	price: z.number().nonnegative("Harga/nominal tidak boleh negatif").default(0),
	fee: z.number().nonnegative("Biaya transaksi tidak boleh negatif").default(0),
	totalAmount: z
		.number()
		.positive("Total nominal wajib lebih dari 0")
		.optional(),
	notes: z.string().max(255).optional(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
