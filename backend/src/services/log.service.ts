import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
import type { CreateActivityLogInput } from "../types/log.type.js";

export const createActivityLog = async (params: CreateActivityLogInput) => {
	return prisma.activityLog.create({
		data: {
			userId: params.userId,
			action: params.action,
			entity: params.entity,
			...(params.entityId !== undefined ? { entityId: params.entityId } : {}),
			description: params.description,
			...(params.details !== undefined
				? { details: params.details as Prisma.InputJsonValue }
				: {}),
		},
	});
};

export const getActivityLogs = async (userId: string, limit = 50) => {
	return prisma.activityLog.findMany({
		where: { userId },
		orderBy: { createdAt: "desc" },
		take: limit,
	});
};
