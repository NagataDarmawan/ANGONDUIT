import type { TransactionActionType } from "@/types/asset.type";

export const TRANSACTION_TYPE_FILTERS: ("ALL" | TransactionActionType)[] = [
	"ALL",
	"BELI",
	"JUAL",
	"DIVIDEN",
	"DEPOSIT",
	"PENARIKAN",
	"PENYESUAIAN",
];
