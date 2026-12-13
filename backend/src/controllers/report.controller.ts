import type { Request, Response, NextFunction } from "express";
import * as reportService from "../services/report.service.js";
import { sendSuccess } from "../helpers/response.helper.js";
import { formatDateISO } from "../helpers/date.helper.js";
import { reportQuerySchema } from "../validators/report.validator.js";

function sendAttachmentFile(
	res: Response,
	buffer: Buffer,
	contentType: string,
	extension: "xlsx" | "csv",
) {
	const filename = `Laporan-AngonDuit-${formatDateISO(new Date())}.${extension}`;
	res.setHeader("Content-Type", contentType);
	res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
	res.send(buffer);
}

export const getSummary = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		reportQuerySchema.parse(req.query);
		const summary = await reportService.getPortfolioSummary(req.user!.id);
		sendSuccess(res, "Ringkasan portofolio berhasil diambil", summary);
	} catch (error) {
		next(error);
	}
};

export const exportExcel = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		reportQuerySchema.parse(req.query);
		const buffer = await reportService.generatePortfolioExcel(req.user!.id);
		sendAttachmentFile(
			res,
			buffer,
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"xlsx",
		);
	} catch (error) {
		next(error);
	}
};

export const exportCsv = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		reportQuerySchema.parse(req.query);
		const buffer = await reportService.generatePortfolioCsv(req.user!.id);
		sendAttachmentFile(res, buffer, "text/csv; charset=utf-8", "csv");
	} catch (error) {
		next(error);
	}
};
