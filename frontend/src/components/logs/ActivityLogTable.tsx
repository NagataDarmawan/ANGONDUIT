"use client";

import type { ActivityLogItem } from "@/types/log.type";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";

interface ActivityLogTableProps {
	logs: ActivityLogItem[];
}

const ACTION_VARIANT: Record<string, BadgeVariant> = {
	CREATE: "profit",
	UPDATE: "accent",
	CONVERT: "accent",
	DELETE: "loss",
};

function sanitizeDescription(desc: string): string {
	return desc.replace(/\s*\([0-9a-f]{8}-[0-9a-f-]{27}\)/gi, "").trim();
}

export function ActivityLogTable({ logs }: ActivityLogTableProps) {
	if (logs.length === 0) {
		return (
			<div className="rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
				Belum ada catatan aktivitas sistem.
			</div>
		);
	}

	return (
		<div className="overflow-x-auto rounded-2xl border border-border-subtle bg-bg-surface">
			<table className="w-full border-collapse text-left text-xs">
				<thead>
					<tr className="border-b border-border-subtle bg-bg-elevated/50 font-mono text-[11px] uppercase text-text-muted">
						<th className="px-4 py-3">Waktu</th>
						<th className="px-4 py-3">Aksi</th>
						<th className="px-4 py-3">Entitas</th>
						<th className="px-4 py-3">Deskripsi Aktivitas</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-border-subtle/60">
					{logs.map((log) => {
						const variant =
							ACTION_VARIANT[log.action.toUpperCase()] ?? "default";

						return (
							<tr key={log.id} className="hover:bg-bg-elevated/40">
								<td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-text-secondary">
									{new Date(log.createdAt).toLocaleString("id-ID", {
										day: "2-digit",
										month: "short",
										year: "numeric",
										hour: "2-digit",
										minute: "2-digit",
									})}
								</td>
								<td className="px-4 py-3">
									<Badge variant={variant}>{log.action}</Badge>
								</td>
								<td className="px-4 py-3 font-mono text-[11px] font-medium text-text-primary">
									{log.entity}
								</td>
								<td className="px-4 py-3 text-text-secondary">
									{sanitizeDescription(log.description)}
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
