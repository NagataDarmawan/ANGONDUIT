import bcrypt from "bcryptjs";
import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/error.middleware.js";
import type {
	UpdateProfileInput,
	ChangePasswordInput,
} from "../validators/setting.validator.js";
import type {
	UserPreferences,
	UserSettingsResponse,
} from "../types/setting.type.js";

export const updateUserSettings = async (
	userId: string,
	data: UpdateProfileInput,
): Promise<UserSettingsResponse> => {
	const updated = await prisma.user.update({
		where: { id: userId },
		data: {
			...(data.name !== undefined ? { name: data.name } : {}),
			...(data.baseCurrency !== undefined
				? { baseCurrency: data.baseCurrency }
				: {}),
			...(data.usdToIdrRate !== undefined
				? { usdToIdrRate: data.usdToIdrRate }
				: {}),
			...(data.preferences !== undefined
				? { preferences: data.preferences as Prisma.InputJsonValue }
				: {}),
		},
		select: {
			id: true,
			name: true,
			email: true,
			baseCurrency: true,
			usdToIdrRate: true,
			preferences: true,
			updatedAt: true,
		},
	});

	return {
		...updated,
		usdToIdrRate: Number(updated.usdToIdrRate),
		preferences: (updated.preferences as UserPreferences | null) ?? null,
	};
};

export const changeUserPassword = async (
	userId: string,
	data: ChangePasswordInput,
): Promise<void> => {
	const user = await prisma.user.findUnique({ where: { id: userId } });
	if (!user) throw new AppError("Pengguna tidak ditemukan", 404);

	const isMatch = await bcrypt.compare(data.currentPassword, user.password);
	if (!isMatch) {
		throw new AppError("Password saat ini tidak sesuai", 400);
	}

	const hashedPassword = await bcrypt.hash(data.newPassword, 10);
	await prisma.user.update({
		where: { id: userId },
		data: { password: hashedPassword },
	});
};
