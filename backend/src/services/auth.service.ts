import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/error.middleware.js";
import type { LoginInput } from "../validators/auth.validator.js";
import { syncUsdToIdrRate } from "../helpers/currency.helper.js";

export const loginUser = async (data: LoginInput) => {
	const user = await prisma.user.findUnique({
		where: { email: data.email },
	});

	if (!user) {
		throw new AppError("Email atau password salah", 401);
	}

	const isPasswordValid = await bcrypt.compare(data.password, user.password);
	if (!isPasswordValid) {
		throw new AppError("Email atau password salah", 401);
	}

	// Otomatis sinkronkan kurs USD -> IDR terbaru saat login
	const latestRate = await syncUsdToIdrRate(user.id);

	const token = jwt.sign(
		{ id: user.id, email: user.email },
		process.env.JWT_SECRET!,
		{ expiresIn: "7d" },
	);

	return {
		token,
		user: {
			id: user.id,
			name: user.name,
			email: user.email,
			baseCurrency: user.baseCurrency,
			usdToIdrRate: latestRate,
		},
	};
};

export const getUserProfile = async (userId: string) => {
	const user = await prisma.user.findUnique({
		where: { id: userId },
		select: {
			id: true,
			name: true,
			email: true,
			baseCurrency: true,
			usdToIdrRate: true,
			preferences: true,
			createdAt: true,
		},
	});

	if (!user) {
		throw new AppError("Pengguna tidak ditemukan", 404);
	}

	const latestRate = await syncUsdToIdrRate(user.id);

	return {
		...user,
		usdToIdrRate: latestRate,
	};
};
