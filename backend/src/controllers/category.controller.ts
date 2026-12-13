import type { Request, Response, NextFunction } from "express";
import {
	createCategorySchema,
	updateCategorySchema,
} from "../validators/category.validator.js";
import * as categoryService from "../services/category.service.js";
import { sendSuccess } from "../helpers/response.helper.js";

export const getCategories = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const categories = await categoryService.getAllCategories(req.user!.id);
		sendSuccess(res, "Daftar kategori berhasil diambil", categories);
	} catch (error) {
		next(error);
	}
};

export const createCategory = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = createCategorySchema.parse(req.body);
		const category = await categoryService.createCategory(
			req.user!.id,
			validatedData,
		);
		sendSuccess(res, "Kategori berhasil ditambahkan", category, 201);
	} catch (error) {
		next(error);
	}
};

export const updateCategory = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = updateCategorySchema.parse(req.body);
		const category = await categoryService.updateCategory(
			req.user!.id,
			req.params.id as string,
			validatedData,
		);
		sendSuccess(res, "Kategori berhasil diperbarui", category);
	} catch (error) {
		next(error);
	}
};

export const deleteCategory = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		await categoryService.deleteCategory(req.user!.id, req.params.id as string);
		sendSuccess(res, "Kategori berhasil dihapus");
	} catch (error) {
		next(error);
	}
};
