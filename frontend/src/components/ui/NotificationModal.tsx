"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface NotificationModalProps {
	isOpen: boolean;
	type?: "error" | "success";
	title?: string;
	message: string | null;
	onClose: () => void;
}

export function NotificationModal({
	isOpen,
	type = "error",
	title,
	message,
	onClose,
}: NotificationModalProps) {
	useEffect(() => {
		if (!isOpen) return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, onClose]);

	if (!isOpen || !message) return null;

	const isError = type === "error";
	const resolvedTitle = title || (isError ? "Perhatian" : "Berhasil");

	return (
		<div
			onClick={onClose}
			className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-base/75 p-4 backdrop-blur-sm"
		>
			<div
				onClick={(e) => e.stopPropagation()}
				className={`w-full max-w-sm rounded-2xl border bg-bg-surface p-5 shadow-[0_20px_56px_rgba(0,0,0,0.85)] ${
					isError ? "border-loss/40" : "border-profit/40"
				}`}
			>
				<div className="flex items-start justify-between gap-3">
					<div className="flex items-center gap-2.5">
						<div
							className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
								isError ? "bg-loss-soft text-loss" : "bg-profit/15 text-profit"
							}`}
						>
							{isError ? (
								<AlertCircle className="h-5 w-5" />
							) : (
								<CheckCircle2 className="h-5 w-5" />
							)}
						</div>
						<h3 className="text-sm font-bold text-text-primary">
							{resolvedTitle}
						</h3>
					</div>

					<button
						type="button"
						onClick={onClose}
						aria-label="Tutup notifikasi"
						className="rounded-lg p-1 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary"
					>
						<X className="h-4 w-4" />
					</button>
				</div>

				<p className="mt-3 text-xs leading-relaxed text-text-secondary">
					{message}
				</p>

				<div className="mt-5 flex justify-end">
					<button
						type="button"
						onClick={onClose}
						className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
							isError
								? "bg-loss text-white hover:opacity-90"
								: "bg-accent text-bg-base hover:bg-accent-hover"
						}`}
					>
						Mengerti
					</button>
				</div>
			</div>
		</div>
	);
}
