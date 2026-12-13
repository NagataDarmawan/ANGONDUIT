"use client";

import { Eye, EyeOff } from "lucide-react";
import { useHideBalance } from "@/hooks/useHideBalance";

export function HideBalanceToggle() {
	const { isHidden, toggleHideBalance } = useHideBalance();

	return (
		<button
			type="button"
			onClick={toggleHideBalance}
			title={isHidden ? "Tampilkan Saldo" : "Sembunyikan Saldo"}
			aria-label={isHidden ? "Tampilkan Saldo" : "Sembunyikan Saldo"}
			className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-strong bg-bg-elevated text-text-secondary transition hover:border-accent/50 hover:text-text-primary"
		>
			{isHidden ? (
				<EyeOff className="h-3.5 w-3.5 text-accent" />
			) : (
				<Eye className="h-3.5 w-3.5" />
			)}
		</button>
	);
}
