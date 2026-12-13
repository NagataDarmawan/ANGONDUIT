import { z } from "zod";

export const createPlatformSchema = z.object({
	name: z.string().min(1, "Nama platform wajib diisi").max(100),
	type: z.string().min(1, "Tipe platform wajib diisi").max(50),
});

export const updatePlatformSchema = createPlatformSchema.partial();

export type CreatePlatformInput = z.infer<typeof createPlatformSchema>;
export type UpdatePlatformInput = z.infer<typeof updatePlatformSchema>;
