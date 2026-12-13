"use client";

import type React from "react";
import { Edit3, Trash2 } from "lucide-react";

interface MobileCardActionButtonsProps {
	onEdit: () => void;
	onDelete?: () => void;
	extraAction?: React.ReactNode;
}

export function MobileCardActionButtons({
	onEdit,
	onDelete,
	extraAction,
}: MobileCardActionButtonsProps) {
	return (
		<div className="flex justify-end gap-2">
			{extraAction}
			<button
				type="button"
				onClick={onEdit}
				className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1 text-[11px] font-medium text-text-secondary hover:text-text-primary"
			>
				<Edit3 className="h-3 w-3" />
				<span>Edit</span>
			</button>
			{onDelete && (
				<button
					type="button"
					onClick={onDelete}
					className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1 text-[11px] font-medium text-loss hover:bg-loss-soft"
				>
					<Trash2 className="h-3 w-3" />
					<span>Hapus</span>
				</button>
			)}
		</div>
	);
}
