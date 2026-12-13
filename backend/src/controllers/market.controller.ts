import type { Request, Response, NextFunction } from "express";
import { marketChartQuerySchema } from "../validators/market.validator.js";
import * as marketService from "../services/market.service.js";
import { sendSuccess } from "../helpers/response.helper.js";

export const getMarketChart = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedQuery = marketChartQuerySchema.parse(req.query);
		const chartData = await marketService.getMarketChartData(validatedQuery);
		sendSuccess(
			res,
			`Data chart ${chartData.symbol} berhasil diambil`,
			chartData,
		);
	} catch (error) {
		next(error);
	}
};

export const getMarketDirectory = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const items = await marketService.getFullMarketDirectory(req.user?.id);
		sendSuccess(res, `${items.length} instrumen pasar berhasil diambil`, items);
	} catch (error) {
		next(error);
	}
};
