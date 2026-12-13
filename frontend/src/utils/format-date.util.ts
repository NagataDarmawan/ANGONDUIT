export function formatDateId(
	dateInput: string | Date,
	withTime = false,
): string {
	const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
	if (Number.isNaN(date.getTime())) return "-";

	return date.toLocaleDateString("id-ID", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
	});
}
