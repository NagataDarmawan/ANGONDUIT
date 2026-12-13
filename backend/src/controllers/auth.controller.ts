import type { Request, Response, NextFunction } from "express";
import { loginSchema } from "../validators/auth.validator.js";
import * as authService from "../services/auth.service.js";
import { sendSuccess } from "../helpers/response.helper.js";

export const login = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = loginSchema.parse(req.body);
		const result = await authService.loginUser(validatedData);
		sendSuccess(res, "Login berhasil", result);
	} catch (error) {
		next(error);
	}
};

export const getMe = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const profile = await authService.getUserProfile(req.user!.id);
		sendSuccess(res, "Profil berhasil diambil", profile);
	} catch (error) {
		next(error);
	}
};
