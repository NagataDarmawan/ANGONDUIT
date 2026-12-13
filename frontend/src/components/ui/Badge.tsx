"use client";

import type React from "react";

export type BadgeVariant = "default" | "accent" | "profit" | "loss";

interface BadgeProps {
	children: React.ReactNode;
	variant?: BadgeVariant;
	className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
	default: "border-border-strong bg-bg-elevated text-text-secondary",
	accent: "border-accent/30 bg-accent-soft text-accent",
	profit: "border-profit/30 bg-profit/10 text-profit",
	loss: "border-loss/30 bg-loss-soft text-loss",
};

export function Badge({
	children,
	variant = "default",
	className = "",
}: BadgeProps) {
	return (
		<span
			className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
		>
			{children}
		</span>
	);
}
