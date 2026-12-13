"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { LoginPayload, UserProfile } from "@/types/auth.type";
import { loginUser, fetchCurrentUser } from "@/services/auth.service";
import { syncCurrencyCacheFromUser } from "@/services/settings.service";
import { setToken, removeToken } from "@/utils/storage.util";

export const useAuth = () => {
	const router = useRouter();
	const [user, setUser] = useState<UserProfile | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);

	const login = useCallback(
		async (payload: LoginPayload) => {
			setIsLoading(true);
			setError(null);
			try {
				const data = await loginUser(payload);
				setToken(data.token);
				setUser(data.user);
				syncCurrencyCacheFromUser(data.user);
				router.push("/");
			} catch (err) {
				const message =
					err instanceof Error ? err.message : "Email atau password salah";
				setError(message);
			} finally {
				setIsLoading(false);
			}
		},
		[router],
	);

	const loadProfile = useCallback(async () => {
		setIsLoading(true);
		try {
			const profile = await fetchCurrentUser();
			setUser(profile);
			syncCurrencyCacheFromUser(profile);
			return profile;
		} catch {
			removeToken();
			router.replace("/login");
			return null;
		} finally {
			setIsLoading(false);
		}
	}, [router]);

	const logout = useCallback(() => {
		removeToken();
		setUser(null);
		router.replace("/login");
	}, [router]);

	return {
		user,
		isLoading,
		error,
		login,
		loadProfile,
		logout,
	};
};
