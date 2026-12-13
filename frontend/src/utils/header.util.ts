import { TERMINAL_MODULES } from "@/constants/navigation.constant";
import type { AccountDisplayInfo } from "@/types/header.type";

export function getActiveModuleLabel(pathname: string): string {
	const currentModule =
		TERMINAL_MODULES.find((item) =>
			item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
		) || TERMINAL_MODULES[0];

	return currentModule.label;
}

export function formatAccountDisplay(user: unknown): AccountDisplayInfo {
	const profileData = user as {
		name?: string;
		fullName?: string;
		username?: string;
		email?: string;
	} | null;

	const displayName =
		profileData?.fullName ||
		profileData?.name ||
		profileData?.username ||
		(profileData?.email ? profileData.email.split("@")[0] : "Memuat akun...");

	const displayEmail = profileData?.email || "-";

	return {
		displayName,
		displayEmail,
	};
}
