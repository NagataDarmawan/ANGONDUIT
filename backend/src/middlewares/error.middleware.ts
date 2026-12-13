import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { sendError } from "../helpers/response.helper";

export class AppError extends Error {
	statusCode: number;

	constructor(message: string, statusCode = 400) {
		super(message);
		this.statusCode = statusCode;
	}
}

export const errorHandler = (
	err: unknown,
	_req: Request,
	res: Response,
	_next: NextFunction,
) => {
	if (err instanceof ZodError) {
		const formattedErrors = err.issues.map((issue) => ({
			field: issue.path.join("."),
			message: issue.message,
		}));
		return sendError(res, "Validasi input gagal", 422, formattedErrors);
	}

	if (err instanceof AppError) {
		return sendError(res, err.message, err.statusCode);
	}

	console.error("[UNHANDLED ERROR]:", err);
	return sendError(res, "Terjadi kesalahan pada server internal", 500);
};
