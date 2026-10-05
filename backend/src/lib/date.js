const timeZone = process.env.APP_TIMEZONE ?? "Australia/Adelaide"


//Convert to date in Adelaide from Date format from Up bank: 2026-10-03T11:42:14+10:00 -> "2026-10-3"
export function toLocaleDate(value) {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: timeZone, year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date(value));
}

export const today = () => toLocaleDate(new Date());
export const currentMonth = () => today().slice(0, 7);


//Return the chose month range
//{start: month - date, end: month, date, days}
export function monthRange(month) {
    const [y, m] = month.split("-").map(Number);
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return { start: `${month}-01`, end: `${month}-${String(days).padStart(2, "0")}`, days };
}

// addMonths("2026-09", -1) -> "2026-08"
export function addMonths(month, n) {
    const [y, m] = month.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}
