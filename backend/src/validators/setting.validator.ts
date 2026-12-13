import { z } from "zod";

export const updateProfileSchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, "Nama minimal 2 karakter")
		.max(100, "Nama maksimal 100 karakter")
		.optional(),
	baseCurrency: z.enum(["IDR", "USD"]).optional(),
	usdToIdrRate: z
		.number({ error: "Kurs USD/IDR harus berupa angka valid" })
		.positive("Kurs USD/IDR harus lebih dari 0")
		.optional(),
	preferences: z.record(z.string(), z.unknown()).optional(),
});

export const changePasswordSchema = z
	.object({
		currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
		newPassword: z
			.string()
			.min(8, "Password baru minimal 8 karakter")
			.max(100, "Password baru maksimal 100 karakter"),
		confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: "Konfirmasi password baru tidak cocok",
		path: ["confirmPassword"],
	})
	.refine((data) => data.currentPassword !== data.newPassword, {
		message: "Password baru tidak boleh sama dengan password saat ini",
		path: ["newPassword"],
	});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
