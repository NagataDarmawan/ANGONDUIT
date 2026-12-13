"use client";

import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
	isOpen: boolean;
	title: string;
	message: string;
	confirmLabel?: string;
	cancelLabel?: string;
	isLoading?: boolean;
	onConfirm: () => void | Promise<void>;
	onCancel: () => void;
}

export function ConfirmModal({
	isOpen,
	title,
	message,
	confirmLabel = "Ya, Hapus",
	cancelLabel = "Batal",
	isLoading = false,
	onConfirm,
	onCancel,
}: ConfirmModalProps) {
	if (!isOpen) return null;

	return (
		<div
			onClick={() => !isLoading && onCancel()}
			className="fixed inset-0 z-[90] flex items-center justify-center bg-bg-base/75 p-4 backdrop-blur-sm"
		>
			<div
				onClick={(e) => e.stopPropagation()}
				className="w-full max-w-md rounded-2xl border border-loss/30 bg-bg-surface p-5 shadow-[0_16px_48px_rgba(0,0,0,0.85)] sm:p-6"
			>
				<div className="flex items-start justify-between gap-3">
					<div className="flex items-start gap-3">
						<div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-loss/30 bg-loss-soft text-loss">
							<AlertTriangle className="h-4 w-4" />
						</div>
						<div>
							<h3 className="text-sm font-bold text-text-primary">{title}</h3>
							<p className="mt-1 text-xs leading-relaxed text-text-secondary">
								{message}
							</p>
						</div>
					</div>

					<button
						type="button"
						disabled={isLoading}
						onClick={onCancel}
						className="rounded-lg p-1 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary disabled:opacity-50"
					>
						<X className="h-4 w-4" />
					</button>
				</div>

				<div className="mt-5 flex justify-end gap-2 border-t border-border-subtle pt-4">
					<button
						type="button"
						disabled={isLoading}
						onClick={onCancel}
						className="rounded-xl border border-border-strong px-4 py-2 text-xs font-medium text-text-secondary transition hover:bg-bg-elevated hover:text-text-primary disabled:opacity-50"
					>
						{cancelLabel}
					</button>
					<button
						type="button"
						disabled={isLoading}
						onClick={() => void onConfirm()}
						className="rounded-xl bg-loss px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
					>
						{isLoading ? "Memproses..." : confirmLabel}
					</button>
				</div>
			</div>
		</div>
	);
}
