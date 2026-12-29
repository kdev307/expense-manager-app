import type { Expense } from "./expensesApi";
import { parseDate } from "./format";

export interface CategoryTotal {
    category: string;
    amount: number;
}

export interface MonthSummary {
    total: number;
    count: number;
    categories: CategoryTotal[]; // Highest first
}

export const UNCATEGORISED = "Other";

// The start of an expense date in the given month, such as "2026-12"
const monthKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

export const inMonth = (expenses: Expense[], month: Date) =>
    expenses.filter(({ date }) => date.startsWith(monthKey(month)));

export const startOfMonth = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), 1);

// The first day of the month with the oldest expense, or null without expenses
export function earliestMonth(expenses: Expense[]): Date | null {
    if (expenses.length === 0) return null;
    const oldest = expenses.reduce(
        (oldest, { date }) => (date < oldest ? date : oldest),
        expenses[0].date
    );
    return startOfMonth(parseDate(oldest));
}

// Summaries of the current month run up to today, and others to their last day
export function lastDayToShow(month: Date, today: Date): Date {
    const isCurrent = monthKey(month) === monthKey(today);
    return isCurrent
        ? today
        : new Date(month.getFullYear(), month.getMonth() + 1, 0);
}

const monthsBefore = (today: Date, count: number) =>
    new Date(today.getFullYear(), today.getMonth() - count, 1);

const sum = (expenses: Expense[]) =>
    expenses.reduce((total, { amount }) => total + Number(amount), 0);

export function summariseMonth(expenses: Expense[], until: Date): MonthSummary {
    const current = inMonth(expenses, until);

    const totals = new Map<string, number>();
    for (const { category_name, amount } of current) {
        const name = category_name ?? UNCATEGORISED;
        totals.set(name, (totals.get(name) ?? 0) + Number(amount));
    }
    return {
        total: sum(current),
        count: current.length,
        categories: [...totals]
            .map(([category, amount]) => ({ category, amount }))
            .sort((a, b) => b.amount - a.amount),
    };
}

export interface MonthTotal {
    month: Date;
    amount: number;
}

// Totals for a few months, oldest first, ending with the month of "until"
export function monthlyTotals(
    expenses: Expense[],
    until: Date,
    count: number
): MonthTotal[] {
    return Array.from({ length: count }, (_, index) => {
        const month = monthsBefore(until, count - 1 - index);
        return { month, amount: sum(inMonth(expenses, month)) };
    });
}

export interface DayTotal {
    day: number;
    current: number | null; // null for days that have not happened yet
    previous: number | null; // null for days last month did not have
}

// Running totals by day, for the month of "until" and the month before
export function runningTotals(expenses: Expense[], until: Date): DayTotal[] {
    const lastMonth = monthsBefore(until, 1);
    const daysIn = (month: Date) =>
        new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const upTo = (monthExpenses: Expense[], day: number) =>
        sum(monthExpenses.filter(({ date }) => Number(date.slice(8)) <= day));

    const current = inMonth(expenses, until);
    const previous = inMonth(expenses, lastMonth);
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
