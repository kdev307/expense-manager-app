// interface Expense {
//     date: string;
//     amount: number;
//     category: string;
// }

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

export function getMonthlySpending(expenses: Expenses[]): {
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

        if (expenseMonth === currMonth && expenseYear === currYear) {
            total += Number(expense.amount);

            if (!categoryTotal[expense.category_name]) {
                categoryTotal[expense.category_name] = Number(0);
            }
            categoryTotal[expense.category_name] += Number(expense.amount);
        }
    });

    const categoryList = Object.entries(categoryTotal)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount);

    return { total, categoryList };
}
