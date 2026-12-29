import type { DayAmount } from "./expensesApi";

export const UNCATEGORISED = "Other";

// Such as "2026-12"
export const toMonthString = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

export const startOfMonth = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), 1);

export const endOfMonth = (month: Date) =>
    new Date(month.getFullYear(), month.getMonth() + 1, 0);

const monthsBefore = (date: Date, count: number) =>
    new Date(date.getFullYear(), date.getMonth() - count, 1);

const inMonth = (days: DayAmount[], month: Date) =>
    days.filter(({ date }) => date.startsWith(toMonthString(month)));

export const sum = (items: { amount: string }[]) =>
    items.reduce((total, { amount }) => total + Number(amount), 0);

export interface MonthTotal {
    month: Date;
    amount: number;
}

// Totals for a few months, oldest first, ending with the month of "until"
export function monthlyTotals(
    days: DayAmount[],
    until: Date,
    count: number
): MonthTotal[] {
    return Array.from({ length: count }, (_, index) => {
        const month = monthsBefore(until, count - 1 - index);
        return { month, amount: sum(inMonth(days, month)) };
    });
}

export interface RunningTotal {
    day: number;
    current: number | null; // null for days that have not happened yet
    previous: number | null; // null for days the month before did not have
}

// Running totals by day, for the month of "until" and the month before
export function runningTotals(days: DayAmount[], until: Date): RunningTotal[] {
    const lastMonth = monthsBefore(until, 1);
    const daysIn = (month: Date) => endOfMonth(month).getDate();
    const upTo = (monthDays: DayAmount[], day: number) =>
        sum(monthDays.filter(({ date }) => Number(date.slice(8)) <= day));

    const current = inMonth(days, until);
    const previous = inMonth(days, lastMonth);
    const length = Math.max(daysIn(until), daysIn(lastMonth));
    return Array.from({ length }, (_, index) => {
        const day = index + 1;
        return {
            day,
            current: day <= until.getDate() ? upTo(current, day) : null,
            previous: day <= daysIn(lastMonth) ? upTo(previous, day) : null,
        };
    });
}
