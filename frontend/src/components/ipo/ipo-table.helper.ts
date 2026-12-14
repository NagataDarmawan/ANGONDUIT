import type { IpoTrackerItem, IpoTrackingStatus } from "@/types/ipo.type";
import type { BadgeVariant } from "@/components/ui/Badge";
import { formatDateId } from "@/utils/format-date.util";

export const IPO_STATUS_VARIANT: Record<IpoTrackingStatus, BadgeVariant> = {
	DIPANTAU: "default",
	SUDAH_PESAN: "accent",
	MENDAPAT_PENJATAHAN: "profit",
	TIDAK_MENDAPAT: "loss",
	SELESAI: "default",
};

function formatOfferingRange(
	startDate: string | null,
	endDate: string | null,
): string | null {
	if (!startDate && !endDate) return null;
	if (startDate && endDate) {
		const startFormatted = formatDateId(startDate);
		const endFormatted = formatDateId(endDate);
		const sameYear = startFormatted.slice(-4) === endFormatted.slice(-4);
		const compactStart = sameYear
			? startFormatted.slice(0, -5)
			: startFormatted;
		return `${compactStart} – ${endFormatted}`;
	}
	return formatDateId((startDate || endDate)!);
}

export function getIpoRowViewModel(ipo: IpoTrackerItem) {
	const hasFinal = ipo.finalPrice !== null && ipo.finalPrice > 0;
	const displayPrice = hasFinal ? ipo.finalPrice! : ipo.offerPrice;
	const refundAmount =
		ipo.refundAmount ?? Math.max(0, ipo.orderedAmount - ipo.realizedAmount);
	const allotmentRatio =
		ipo.allotmentRatio ??
		(ipo.orderedLots > 0
			? Number(((ipo.allottedLots / ipo.orderedLots) * 100).toFixed(1))
			: 0);

	return {
		offeringRange: formatOfferingRange(ipo.offerStartDate, ipo.offerEndDate),
		hasFinal,
		displayPrice,
		hasDifferentOfferPrice: hasFinal && ipo.finalPrice !== ipo.offerPrice,
		refundAmount,
		allotmentRatio,
	};
}