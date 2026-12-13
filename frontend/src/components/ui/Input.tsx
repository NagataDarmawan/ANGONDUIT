import type React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label?: string;
	error?: string;
	rightElement?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
	label,
	error,
	rightElement,
	className = "",
	id,
	...props
}) => {
	return (
		<div className="w-full">
			{label && (
				<label
					htmlFor={id}
					className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-accent"
				>
					{label}
				</label>
			)}
			<div className="relative">
				<input
					id={id}
					className={`w-full rounded-xl border bg-bg-elevated px-3.5 py-2.5 text-sm text-text-primary transition placeholder:text-text-muted focus:outline-none focus:ring-2 ${
						error
							? "border-loss focus:border-loss focus:ring-loss-soft"
							: "border-accent/40 hover:border-accent/70 focus:border-accent focus:bg-bg-surface focus:ring-accent-soft"
					} ${rightElement ? "pr-10" : ""} ${className}`}
					{...props}
				/>
				{rightElement && (
					<div className="absolute inset-y-0 right-3 flex items-center text-accent/80">
						{rightElement}
					</div>
				)}
			</div>
			{error && <p className="mt-1 text-xs text-loss">{error}</p>}
		</div>
	);
};
