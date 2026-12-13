import type { Request, Response, NextFunction } from "express";
import {
	createAssetSchema,
	updateAssetSchema,
} from "../validators/asset.validator.js";
import * as assetService from "../services/asset.service.js";
import { sendSuccess } from "../helpers/response.helper.js";

export const getAssets = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const assets = await assetService.getAllAssets(req.user!.id);
		sendSuccess(res, "Daftar aset berhasil diambil", assets);
	} catch (error) {
		next(error);
	}
};

export const getAssetDetail = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const asset = await assetService.getAssetById(
			req.user!.id,
			req.params.id as string,
		);
		sendSuccess(res, "Detail aset berhasil diambil", asset);
	} catch (error) {
		next(error);
	}
};

export const createAsset = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = createAssetSchema.parse(req.body);
		const asset = await assetService.createAsset(req.user!.id, validatedData);
		sendSuccess(res, "Aset berhasil ditambahkan", asset, 201);
	} catch (error) {
		next(error);
	}
};

export const updateAsset = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = updateAssetSchema.parse(req.body);
		const asset = await assetService.updateAsset(
			req.user!.id,
			req.params.id as string,
			validatedData,
		);
		sendSuccess(res, "Aset berhasil diperbarui", asset);
	} catch (error) {
		next(error);
	}
};

export const deleteAsset = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		await assetService.deleteAsset(req.user!.id, req.params.id as string);
		sendSuccess(res, "Aset berhasil dihapus");
	} catch (error) {
		next(error);
	}
};

export const syncAssetPrices = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const result = await assetService.syncMarketPrices(req.user!.id);
		sendSuccess(
			res,
			`${result.updatedCount} aset berhasil disinkronkan`,
			result,
		);
	} catch (error) {
		next(error);
	}
};
