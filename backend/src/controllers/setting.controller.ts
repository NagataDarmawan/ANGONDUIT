import type { Request, Response, NextFunction } from "express";
import {
	changePasswordSchema,
	updateProfileSchema,
} from "../validators/setting.validator.js";
import * as settingService from "../services/setting.service.js";
import { sendSuccess } from "../helpers/response.helper.js";
import { AppError } from "../middlewares/error.middleware.js";

export const updateSettings = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		if (!req.user) {
			throw new AppError("Sesi tidak valid, silakan login kembali", 401);
		}

		const validated = updateProfileSchema.parse(req.body);
		const updated = await settingService.updateUserSettings(
			req.user.id,
			validated,
		);
		sendSuccess(res, "Pengaturan akun berhasil diperbarui", updated);
	} catch (error) {
		next(error);
	}
};

export const changePassword = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		if (!req.user) {
			throw new AppError("Sesi tidak valid, silakan login kembali", 401);
		}

		const validated = changePasswordSchema.parse(req.body);
		await settingService.changeUserPassword(req.user.id, validated);
		sendSuccess(res, "Password berhasil diperbarui", null);
	} catch (error) {
		next(error);
	}
};
