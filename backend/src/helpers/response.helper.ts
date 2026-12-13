import type { Response } from "express";

export const sendSuccess = <T>(
	res: Response,
	message: string,
	data?: T,
	statusCode = 200,
) => {
	return res.status(statusCode).json({
		success: true,
		message,
		data: data ?? null,
	});
};

export const sendError = (
	res: Response,
	message: string,
	statusCode = 400,
	errors?: unknown,
) => {
	return res.status(statusCode).json({
		success: false,
		message,
		errors: errors ?? null,
	});
};
