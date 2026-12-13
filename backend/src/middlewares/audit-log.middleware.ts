import type { Request, Response, NextFunction } from "express";
import { createActivityLog } from "../services/log.service.js";
import type { AuditAction } from "../types/log.type.js";

const METHOD_TO_ACTION: Record<string, AuditAction> = {
	POST: "CREATE",
	PATCH: "UPDATE",
	PUT: "UPDATE",
	DELETE: "DELETE",
};

const ACTION_LABEL: Record<AuditAction, string> = {
	CREATE: "Menambahkan data",
	UPDATE: "Memperbarui data",
	DELETE: "Menghapus data",
};

const ENTITY_LABEL: Record<string, string> = {
	ASSET: "Aset",
	TRANSACTION: "Transaksi",
	IPO: "e-IPO",
	PLATFORM: "Platform",
	CATEGORY: "Kategori",
	SETTING: "Pengaturan",
};

export const auditLogger = (entity: string) => {
	return (req: Request, res: Response, next: NextFunction) => {
		const action = METHOD_TO_ACTION[req.method];
		if (!action) {
			return next();
		}

		res.on("finish", () => {
			if (res.statusCode >= 200 && res.statusCode < 300 && req.user?.id) {
				const entityId = (req.params.id as string | undefined) ?? undefined;
				const targetLabel = ENTITY_LABEL[entity.toUpperCase()] ?? entity;
				const hint =
					typeof req.body?.ticker === "string" && req.body.ticker.trim()
						? ` (${req.body.ticker.trim().toUpperCase()})`
						: typeof req.body?.name === "string" && req.body.name.trim()
							? ` (${req.body.name.trim()})`
							: "";

				createActivityLog({
					userId: req.user.id,
					action,
					entity,
					...(entityId ? { entityId } : {}),
					description: `${ACTION_LABEL[action]} ${targetLabel}${hint}`,
				}).catch(() => {
					// Kegagalan pencatatan log tidak boleh menggagalkan respons utama
				});
			}
		});

		next();
	};
};
