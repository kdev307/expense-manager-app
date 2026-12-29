import type { Expense } from "./expensesApi";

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

export function summariseMonth(expenses: Expense[], today: Date): MonthSummary {
    const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
    const current = expenses.filter(({ date }) => date.startsWith(month));

    const totals = new Map<string, number>();
    for (const { category_name, amount } of current) {
        const name = category_name ?? UNCATEGORISED;
        totals.set(name, (totals.get(name) ?? 0) + Number(amount));
    }
    return {
        total: current.reduce((sum, { amount }) => sum + Number(amount), 0),
        count: current.length,
        categories: [...totals]
            .map(([category, amount]) => ({ category, amount }))
            .sort((a, b) => b.amount - a.amount),
    };
}
