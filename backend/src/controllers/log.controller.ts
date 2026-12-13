import type { Request, Response, NextFunction } from "express";
import * as logService from "../services/log.service.js";
import { sendSuccess } from "../helpers/response.helper.js";

export const getLogs = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const limit = req.query.limit ? Number(req.query.limit) : 50;
		const logs = await logService.getActivityLogs(req.user!.id, limit);
		sendSuccess(res, "Log aktivitas berhasil diambil", logs);
	} catch (error) {
		next(error);
	}
};
