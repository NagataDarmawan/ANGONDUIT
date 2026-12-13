export function getPnlTextColor(value: number): string {
	if (value > 0) return "text-profit";
	if (value < 0) return "text-loss";
	return "text-text-secondary";
}
