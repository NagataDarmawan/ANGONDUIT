import { apiClient } from "./api-client";
import type {
	AuthResponseData,
	LoginPayload,
	UserProfile,
} from "@/types/auth.type";

export const loginUser = async (
	payload: LoginPayload,
): Promise<AuthResponseData> => {
	const res = await apiClient<AuthResponseData>("/auth/login", {
		method: "POST",
		body: JSON.stringify(payload),
		skipAuthRedirect: true,
	});
	return res.data;
};

export const fetchCurrentUser = async (): Promise<UserProfile> => {
	const res = await apiClient<UserProfile>("/auth/me", {
		method: "GET",
	});
	return res.data;
};
