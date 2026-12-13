import type { IpoTrackerItem, IpoTrackingStatus } from "@/types/ipo.type";
import type { BadgeVariant } from "@/components/ui/Badge";
import { formatDateId } from "@/utils/format-date.util";

export const IPO_STATUS_VARIANT: Record<IpoTrackingStatus, BadgeVariant> = {
	DIPANTAU: "default",
	MASA_PENAWARAN: "accent",
	SUDAH_PESAN: "accent",
	MENDAPAT_PENJATAHAN: "profit",
	TIDAK_MENDAPAT: "loss",
	LISTING: "profit",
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

function getEffectivePotentialPnl(ipo: IpoTrackerItem): number | null {
	if (
		ipo.allottedLots <= 0 ||
		ipo.listingPrice === null ||
		ipo.listingPrice <= 0
	) {
		return null;
	}
	if (ipo.potentialPnl !== null) return ipo.potentialPnl;
	const shares =
		ipo.allottedShares > 0 ? ipo.allottedShares : ipo.allottedLots * 100;
	return ipo.listingPrice * shares - ipo.realizedAmount;
}

export function getIpoRowViewModel(ipo: IpoTrackerItem) {
	const hasFinal = ipo.finalPrice !== null && ipo.finalPrice > 0;
	const isRealized = ipo.realizedPnl !== null;
	return {
		offeringRange: formatOfferingRange(ipo.offerStartDate, ipo.offerEndDate),
		pnlValue: isRealized ? ipo.realizedPnl : getEffectivePotentialPnl(ipo),
		isRealized,
		hasFinal,
		displayPrice: hasFinal ? ipo.finalPrice! : ipo.offerPrice,
		hasDifferentOfferPrice: hasFinal && ipo.finalPrice !== ipo.offerPrice,
	};
}
