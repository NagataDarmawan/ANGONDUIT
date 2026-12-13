import type { Request, Response, NextFunction } from "express";
import {
	createTransactionSchema,
	updateTransactionSchema,
} from "../validators/transaction.validator.js";
import * as transactionService from "../services/transaction.service.js";
import { sendSuccess } from "../helpers/response.helper.js";

export const getTransactions = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const assetId = req.query.assetId as string | undefined;
		const transactions = await transactionService.getAllTransactions(
			req.user!.id,
			assetId,
		);
		sendSuccess(res, "Daftar transaksi berhasil diambil", transactions);
	} catch (error) {
		next(error);
	}
};

export const createTransaction = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = createTransactionSchema.parse(req.body);
		const transaction = await transactionService.createTransaction(
			req.user!.id,
			validatedData,
		);
		sendSuccess(res, "Transaksi berhasil dicatat", transaction, 201);
	} catch (error) {
		next(error);
	}
};

export const updateTransaction = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const validatedData = updateTransactionSchema.parse(req.body);
		const transaction = await transactionService.updateTransaction(
			req.user!.id,
			req.params.id as string,
			validatedData,
		);
		sendSuccess(res, "Transaksi berhasil diperbarui", transaction);
	} catch (error) {
		next(error);
	}
};

export const deleteTransaction = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		await transactionService.deleteTransaction(
			req.user!.id,
			req.params.id as string,
		);
		sendSuccess(res, "Transaksi berhasil dihapus");
	} catch (error) {
		next(error);
	}
};
