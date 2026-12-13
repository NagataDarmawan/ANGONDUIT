"use client";

import type React from "react";
import { X } from "lucide-react";

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	subtitle?: string;
	maxWidthClass?: string;
	children: React.ReactNode;
}

export function Modal({
	isOpen,
	onClose,
	title,
	subtitle,
	maxWidthClass = "max-w-xl",
	children,
}: ModalProps) {
	if (!isOpen) return null;

	return (
		<div
			onClick={onClose}
			className="fixed inset-0 z-[80] flex items-center justify-center bg-bg-base/75 p-4 backdrop-blur-sm"
		>
			<div
				onClick={(e) => e.stopPropagation()}
				className={`max-h-[90vh] w-full ${maxWidthClass} overflow-y-auto rounded-2xl border border-accent/30 bg-bg-surface p-5 shadow-[0_16px_48px_rgba(0,0,0,0.85)] sm:p-6`}
			>
				<div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3.5">
					<div>
						<h2 className="text-base font-bold text-text-primary">{title}</h2>
						{subtitle && (
							<p className="mt-0.5 text-xs text-text-muted">{subtitle}</p>
						)}
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Tutup modal"
						className="rounded-lg p-1.5 text-text-muted transition hover:bg-bg-elevated hover:text-text-primary"
					>
						<X className="h-4 w-4" />
					</button>
				</div>

				{children}
			</div>
		</div>
	);
}
