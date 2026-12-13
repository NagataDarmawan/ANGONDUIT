export interface UserProfile {
	id: string;
	name: string;
	email: string;
	baseCurrency: "IDR" | "USD";
	usdToIdrRate: number;
	preferences?: Record<string, unknown> | null;
	createdAt?: string;
	updatedAt?: string;
}

export interface LoginPayload {
	email: string;
	password: string;
}

export interface AuthResponseData {
	token: string;
	user: UserProfile;
}
