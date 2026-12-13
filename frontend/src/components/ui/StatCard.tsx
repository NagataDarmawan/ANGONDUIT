"use client";


interface StatCardProps {
	label: string;
	value: string;
	sublabel?: string;
	valueClassName?: string;
	sublabelClassName?: string;
	highlight?: boolean;
}

export function StatCard({
	label,
	value,
	sublabel,
	valueClassName = "text-text-primary",
	sublabelClassName = "text-text-muted",
	highlight = false,
}: StatCardProps) {
	return (
		<div
			className={`rounded-2xl border bg-bg-surface p-4 ${
				highlight ? "border-accent/30" : "border-border-subtle"
			}`}
		>
			<p className="text-[11px] font-medium text-text-muted">{label}</p>
			<p
				className={`mt-1.5 font-mono text-lg font-bold tabular-nums ${valueClassName}`}
			>
				{value}
			</p>
			{sublabel && (
				<p className={`mt-1 font-mono text-[11px] ${sublabelClassName}`}>
					{sublabel}
				</p>
			)}
		</div>
	);
}
