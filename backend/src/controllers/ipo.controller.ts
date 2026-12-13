import type { Request, Response, NextFunction } from "express";
import {
	createIpoSchema,
	updateIpoSchema,
	convertIpoSchema,
} from "../validators/ipo.validator.js";
import * as ipoService from "../services/ipo.service.js";
import { sendSuccess } from "../helpers/response.helper.js";

export const getIpos = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const ipos = await ipoService.getAllIpos(req.user!.id);
		sendSuccess(res, "Daftar pantauan IPO berhasil diambil", ipos);
	} catch (error) {
		next(error);
	}
};

export const createIpo = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validated = createIpoSchema.parse(req.body);
		const ipo = await ipoService.createIpo(req.user!.id, validated);
		sendSuccess(res, "Data IPO berhasil ditambahkan", ipo, 201);
	} catch (error) {
		next(error);
	}
};

export const updateIpo = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validated = updateIpoSchema.parse(req.body);
		const ipo = await ipoService.updateIpo(
			req.user!.id,
			req.params.id as string,
			validated,
		);
		sendSuccess(res, "Data IPO berhasil diperbarui", ipo);
	} catch (error) {
		next(error);
	}
};

export const convertIpo = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validated = convertIpoSchema.parse(req.body);
		const result = await ipoService.convertIpoToAsset(
			req.user!.id,
			req.params.id as string,
			validated,
		);
		sendSuccess(res, "Penjatahan IPO berhasil dikonversi ke Aset", result);
	} catch (error) {
		next(error);
	}
};

export const deleteIpo = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		await ipoService.deleteIpo(req.user!.id, req.params.id as string);
		sendSuccess(res, "Data IPO berhasil dihapus");
	} catch (error) {
		next(error);
	}
};
