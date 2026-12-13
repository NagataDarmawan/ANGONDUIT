import type React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: "primary" | "secondary" | "danger" | "ghost";
	isLoading?: boolean;
	fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
	children,
	variant = "primary",
	isLoading = false,
	fullWidth = false,
	className = "",
	disabled,
	...props
}) => {
	const variants = {
		primary:
			"border border-accent bg-accent text-accent-foreground font-bold shadow-[0_0_20px_var(--theme-accent-soft)] hover:border-accent-hover hover:bg-accent-hover focus:ring-accent-soft",
		secondary:
			"border border-accent/40 bg-accent-soft text-accent font-semibold hover:border-accent hover:bg-accent/20 focus:ring-accent-soft",
		danger:
			"border border-loss bg-loss text-white font-semibold hover:border-loss-hover hover:bg-loss-hover focus:ring-loss-soft",
		ghost:
			"bg-transparent text-text-secondary hover:bg-accent-soft hover:text-accent",
	};

	return (
		<button
			disabled={disabled || isLoading}
			className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${
				variants[variant]
			} ${fullWidth ? "w-full" : ""} ${className}`}
			{...props}
		>
			{isLoading && (
				<span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
			)}
			{children}
		</button>
	);
};
