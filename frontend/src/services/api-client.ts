import type { ApiResponse } from "@/types/api.type";
import { getToken, removeToken } from "@/utils/storage.util";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface RequestOptions extends RequestInit {
	skipAuthRedirect?: boolean;
}

export const apiClient = async <T>(
	endpoint: string,
	options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
	const { skipAuthRedirect = false, headers, ...restOptions } = options;
	const token = getToken();

	const response = await fetch(`${BASE_URL}${endpoint}`, {
		...restOptions,
		headers: {
			"Content-Type": "application/json",
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...headers,
		},
	});

	const result = await response.json().catch(() => ({
		success: false,
		message: "Gagal memproses respons dari server",
		data: null,
	}));

	if (!response.ok || !result.success) {
		if (
			response.status === 401 &&
			!skipAuthRedirect &&
			typeof window !== "undefined"
		) {
			removeToken();
			// eslint-disable-next-line @next/next/no-location-assign-relative-destination
			window.location.href = "/login";
		}
		throw new Error(result.message || "Terjadi kesalahan pada server");
	}

	return result as ApiResponse<T>;
};
