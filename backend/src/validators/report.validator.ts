import { z } from "zod";

export const reportQuerySchema = z.object({
	startDate: z.coerce.date().optional(),
	endDate: z.coerce.date().optional(),
	categoryId: z.string().uuid("ID kategori tidak valid").optional(),
	platformId: z.string().uuid("ID platform tidak valid").optional(),
});
