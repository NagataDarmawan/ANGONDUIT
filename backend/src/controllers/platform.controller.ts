import type { Request, Response, NextFunction } from "express";
import {
	createPlatformSchema,
	updatePlatformSchema,
} from "../validators/platform.validator.js";
import * as platformService from "../services/platform.service.js";
import { sendSuccess } from "../helpers/response.helper.js";

export const getPlatforms = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const platforms = await platformService.getAllPlatforms(req.user!.id);
		sendSuccess(res, "Daftar platform berhasil diambil", platforms);
	} catch (error) {
		next(error);
	}
};

export const createPlatform = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = createPlatformSchema.parse(req.body);
		const platform = await platformService.createPlatform(
			req.user!.id,
			validatedData,
		);
		sendSuccess(res, "Platform berhasil ditambahkan", platform, 201);
	} catch (error) {
		next(error);
	}
};

export const updatePlatform = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = updatePlatformSchema.parse(req.body);
		const platform = await platformService.updatePlatform(
			req.user!.id,
			req.params.id as string,
			validatedData,
		);
		sendSuccess(res, "Platform berhasil diperbarui", platform);
	} catch (error) {
		next(error);
	}
};

export const deletePlatform = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		await platformService.deletePlatform(req.user!.id, req.params.id as string);
		sendSuccess(res, "Platform berhasil dihapus");
	} catch (error) {
		next(error);
	}
};
