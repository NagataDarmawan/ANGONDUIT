type LogActionType = "CREATE" | "UPDATE" | "DELETE" | "CONVERT" | string;

export interface ActivityLogItem {
	id: string;
	action: LogActionType;
	entity: string;
	entityId: string | null;
	description: string;
	details: Record<string, unknown> | null;
	createdAt: string;
}
