import { apiClient } from "@/services/api-client";
import type { IpoTrackerItem, IpoTrackingStatus } from "@/types/ipo.type";

export interface UpsertIpoPayload {
	platformId?: string;
	companyName: string;
	ticker: string;
	offerPrice: number;
	finalPrice?: number | null;
	offerStartDate?: string;
	offerEndDate?: string;
	listingDate?: string;
	status: IpoTrackingStatus;
	orderedLots: number;
	allottedLots: number;
	notes?: string | null;
}

export interface ConvertIpoPayload {
	categoryId: string;
	platformId?: string;
	fee: number;
	transactionDate?: string;
	isSold?: boolean;
	sellPrice?: number;
	sellFee?: number;
	sellDate?: string;
}

export async function getIposFromDb(): Promise<IpoTrackerItem[]> {
	const res = await apiClient<IpoTrackerItem[]>("/ipos", { method: "GET" });
	return res.data ?? [];
}

export async function createIpoInDb(payload: UpsertIpoPayload): Promise<void> {
	await apiClient<unknown>("/ipos", {
		method: "POST",
		body: JSON.stringify(payload),
	});
}

export async function updateIpoInDb(
	ipoId: string,
	payload: Partial<UpsertIpoPayload>,
): Promise<void> {
	await apiClient<unknown>(`/ipos/${ipoId}`, {
		method: "PATCH",
		body: JSON.stringify(payload),
	});
}

export async function convertIpoInDb(
	ipoId: string,
	payload: ConvertIpoPayload,
): Promise<void> {
	await apiClient<unknown>(`/ipos/${ipoId}/convert`, {
		method: "POST",
		body: JSON.stringify(payload),
	});
}