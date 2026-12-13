import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "./error.middleware.js";

interface JwtPayload {
	id: string;
	email: string;
}

export const authenticate = (
	req: Request,
	_res: Response,
	next: NextFunction,
) => {
	const authHeader = req.headers.authorization;

	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		throw new AppError("Akses ditolak, token tidak ditemukan", 401);
	}

	const token = authHeader.split(" ")[1];
	if (!token) {
		throw new AppError("Format token tidak valid", 401);
	}

	try {
		const secret = process.env.JWT_SECRET!;
		const decoded = jwt.verify(token, secret) as JwtPayload;
		req.user = { id: decoded.id, email: decoded.email };
		next();
	} catch {
		throw new AppError("Token tidak valid atau sudah kedaluwarsa", 401);
	}
};
