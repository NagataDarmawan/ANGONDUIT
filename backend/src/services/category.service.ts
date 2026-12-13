import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/error.middleware.js";
import type {
	CreateCategoryInput,
	UpdateCategoryInput,
} from "../validators/category.validator.js";

export const getAllCategories = async (userId: string) => {
	return prisma.assetCategory.findMany({
		where: { userId },
		orderBy: [{ isDefault: "desc" }, { name: "asc" }],
	});
};

export const createCategory = async (
	userId: string,
	data: CreateCategoryInput,
) => {
	const existing = await prisma.assetCategory.findUnique({
		where: {
			userId_name: { userId, name: data.name },
		},
	});

	if (existing) {
		throw new AppError(`Kategori "${data.name}" sudah ada`, 400);
	}

	return prisma.assetCategory.create({
		data: {
			userId,
			name: data.name,
			isDefault: false,
		},
	});
};

export const updateCategory = async (
	userId: string,
	categoryId: string,
	data: UpdateCategoryInput,
) => {
	const category = await prisma.assetCategory.findFirst({
		where: { id: categoryId, userId },
	});

	if (!category) {
		throw new AppError("Kategori tidak ditemukan", 404);
	}

	const duplicate = await prisma.assetCategory.findFirst({
		where: {
			userId,
			name: data.name,
			NOT: { id: categoryId },
		},
	});

	if (duplicate) {
		throw new AppError(`Kategori "${data.name}" sudah ada`, 400);
	}

	return prisma.assetCategory.update({
		where: { id: categoryId },
		data: { name: data.name },
	});
};

export const deleteCategory = async (userId: string, categoryId: string) => {
	const category = await prisma.assetCategory.findFirst({
		where: { id: categoryId, userId },
		include: { _count: { select: { assets: true } } },
	});

	if (!category) {
		throw new AppError("Kategori tidak ditemukan", 404);
	}

	if (category._count.assets > 0) {
		throw new AppError(
			"Kategori tidak bisa dihapus karena masih digunakan oleh aset",
			400,
		);
	}

	await prisma.assetCategory.delete({ where: { id: categoryId } });
};
