import type { Expense } from "./expensesApi";

export function formatDate(dateString: string): string {
    const options: Intl.DateTimeFormatOptions = {
        year: "numeric",
        month: "long",
        day: "numeric",
    };
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", options);
}

export function getCurrentMonth(): string {
    const currMonth = new Date().toLocaleDateString("default", {
        month: "long",
    });
    return currMonth;
}

export function getMonthlySpending(expenses: Expense[]): {
    total: number;
    categoryList: { category: string; amount: number }[];
} {
    const currMonth = getCurrentMonth();
    const currYear = new Date().getFullYear();
    let total = 0;
    const categoryTotal: { [key: string]: number } = {};

    expenses.forEach((expense) => {
        const expenseDate = new Date(expense.date);
        const expenseMonth = expenseDate.toLocaleDateString("default", {
            month: "long",
        });
        const expenseYear = expenseDate.getFullYear();
        const category = expense.category_name ?? "Other Category";

        if (expenseMonth === currMonth && expenseYear === currYear) {
            total += Number(expense.amount);

            if (!categoryTotal[category]) {
                categoryTotal[category] = Number(0);
            }
            categoryTotal[category] += Number(expense.amount);
        }
    });

    const categoryList = Object.entries(categoryTotal)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount);

    return { total, categoryList };
}
