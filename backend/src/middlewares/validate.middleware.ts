import type { Request, Response, NextFunction } from "express";
import type { z } from "zod";

export const validateBody = (schema: z.ZodType) => {
	return (req: Request, _res: Response, next: NextFunction) => {
		try {
			req.body = schema.parse(req.body);
			next();
		} catch (error) {
			next(error);
		}
	};
};
