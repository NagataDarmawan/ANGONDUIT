import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/error.middleware.js";
import type {
	CreatePlatformInput,
	UpdatePlatformInput,
} from "../validators/platform.validator.js";

export const getAllPlatforms = async (userId: string) => {
	return prisma.platform.findMany({
		where: { userId },
		orderBy: { name: "asc" },
	});
};

export const createPlatform = async (
	userId: string,
	data: CreatePlatformInput,
) => {
	const existing = await prisma.platform.findUnique({
		where: {
			userId_name: { userId, name: data.name },
		},
	});

	if (existing) {
		throw new AppError(`Platform "${data.name}" sudah terdaftar`, 400);
	}

	return prisma.platform.create({
		data: {
			userId,
			name: data.name,
			type: data.type,
		},
	});
};

export const updatePlatform = async (
	userId: string,
	platformId: string,
	data: UpdatePlatformInput,
) => {
	const platform = await prisma.platform.findFirst({
		where: { id: platformId, userId },
	});

	if (!platform) {
		throw new AppError("Platform tidak ditemukan", 404);
	}

	return prisma.platform.update({
		where: { id: platformId },
		data,
	});
};

export const deletePlatform = async (userId: string, platformId: string) => {
	const platform = await prisma.platform.findFirst({
		where: { id: platformId, userId },
		include: { _count: { select: { assets: true } } },
	});

	if (!platform) {
		throw new AppError("Platform tidak ditemukan", 404);
	}

	if (platform._count.assets > 0) {
		throw new AppError(
			"Platform tidak bisa dihapus karena masih memiliki aset terdaftar",
			400,
		);
	}

	await prisma.platform.delete({ where: { id: platformId } });
};
