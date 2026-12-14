"use client";

import type React from "react";

interface SelectOption {
	value: string;
	label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
	label?: string;
	options: SelectOption[];
	placeholderOption?: string;
}

export function Select({
	label,
	options,
	placeholderOption,
	className = "",
	...props
}: SelectProps) {
	return (
		<div className="w-full">
			{label && (
				<label className="mb-1 block text-xs font-medium text-text-secondary">
					{label}
				</label>
			)}
			<select
				{...props}
				className={`w-full rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
			>
				{placeholderOption && <option value="">{placeholderOption}</option>}
				{options.map((opt) => (
					<option key={opt.value} value={opt.value}>
						{opt.label}
					</option>
				))}
			</select>
		</div>
	);
}