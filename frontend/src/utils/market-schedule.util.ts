import type {
	SessionKey,
	TradingScheduleRow,
	TradingScheduleState,
	WibClockParts,
} from "@/types/market.type";

const MONTHS_ID = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"Mei",
	"Jun",
	"Jul",
	"Agu",
	"Sep",
	"Okt",
	"Nov",
	"Des",
];

export function getTradingSchedule(wibDate: Date | null): TradingScheduleState {
	const day = wibDate ? wibDate.getDay() : 1; // 0 = Minggu, 5 = Jumat, 6 = Sabtu
	const isFriday = day === 5;
	const isWeekend = day === 0 || day === 6;

	const rows: TradingScheduleRow[] = [
		{
			key: "pre-opening",
			session: "Pre-opening",
			timeRange: "08:45:00 - 08:59:59",
			orderStatus: "Open",
		},
		{
			key: "sesi-1",
			session: "Sesi 1",
			timeRange: isFriday ? "09:00:00 - 11:29:59" : "09:00:00 - 11:59:59",
			orderStatus: "Open",
			isLiveMarket: true,
		},
		{
			key: "break",
			session: "Break",
			timeRange: isFriday ? "11:30:00 - 13:59:59" : "12:00:00 - 13:29:59",
			orderStatus: "Sending",
		},
		{
			key: "sesi-2",
			session: "Sesi 2",
			timeRange: isFriday ? "14:00:00 - 15:49:59" : "13:30:00 - 15:49:59",
			orderStatus: "Open",
			isLiveMarket: true,
		},
		{
			key: "pre-closing",
			session: "Pre-Closing",
			timeRange: "15:50:00 - 16:01:59",
			orderStatus: "Open",
		},
		{
			key: "post-closing",
			session: "Post-Closing",
			subtitle: "Continuous Auction",
			timeRange: "16:02:00 - 16:15:00",
			orderStatus: "Open",
		},
		{
			key: "pre-market",
			session: "Pre-Market",
			timeRange: "16:15:01 - 08:44:59",
			orderStatus: "Pending",
		},
	];

	if (!wibDate || isWeekend) {
		return {
			rows,
			activeKey: "pre-market",
			activeLabel: isWeekend ? "Market Closed" : "Pre-Market",
			isLiveMarket: false,
		};
	}

	const totalSeconds =
		wibDate.getHours() * 3600 +
		wibDate.getMinutes() * 60 +
		wibDate.getSeconds();

	let activeKey: SessionKey = "pre-market";

	if (
		totalSeconds >= 8 * 3600 + 45 * 60 &&
		totalSeconds <= 8 * 3600 + 59 * 60 + 59
	) {
		activeKey = "pre-opening";
	} else if (
		totalSeconds >= 9 * 3600 &&
		totalSeconds <=
			(isFriday ? 11 * 3600 + 29 * 60 + 59 : 11 * 3600 + 59 * 60 + 59)
	) {
		activeKey = "sesi-1";
	} else if (
		totalSeconds >= (isFriday ? 11 * 3600 + 30 * 60 : 12 * 3600) &&
		totalSeconds <=
			(isFriday ? 13 * 3600 + 59 * 60 + 59 : 13 * 3600 + 29 * 60 + 59)
	) {
		activeKey = "break";
	} else if (
		totalSeconds >= (isFriday ? 14 * 3600 : 13 * 3600 + 30 * 60) &&
		totalSeconds <= 15 * 3600 + 49 * 60 + 59
	) {
		activeKey = "sesi-2";
	} else if (
		totalSeconds >= 15 * 3600 + 50 * 60 &&
		totalSeconds <= 16 * 3600 + 1 * 60 + 59
	) {
		activeKey = "pre-closing";
	} else if (
		totalSeconds >= 16 * 3600 + 2 * 60 &&
		totalSeconds <= 16 * 3600 + 15 * 60
	) {
		activeKey = "post-closing";
	} else {
		activeKey = "pre-market";
	}

	const activeRow = rows.find((r) => r.key === activeKey)!;

	return {
		rows,
		activeKey,
		activeLabel: activeRow.session,
		isLiveMarket: Boolean(activeRow.isLiveMarket),
	};
}

export function getWibDate(date: Date): Date {
	const wibString = date.toLocaleString("en-US", { timeZone: "Asia/Jakarta" });
	return new Date(wibString);
}

export function getWibClockParts(date: Date): WibClockParts {
	const wib = getWibDate(date);

	const day = String(wib.getDate()).padStart(2, "0");
	const month = MONTHS_ID[wib.getMonth()];
	const year = wib.getFullYear();
	const hours = String(wib.getHours()).padStart(2, "0");
	const minutes = String(wib.getMinutes()).padStart(2, "0");
	const seconds = String(wib.getSeconds()).padStart(2, "0");

	return {
		dateTime: `${day} ${month} ${year} ${hours}:${minutes}:${seconds}`,
		zone: "WIB",
	};
}
