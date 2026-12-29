import { api } from "../../app/api";

export interface Expense {
    id: number;
    title: string | null;
    category: number | null;
    category_name?: string;
    amount: string; // The API sends decimals as strings
    date: string; // YYYY-MM-DD
}

export interface ExpenseInput {
    title: string;
    category: number;
    amount: number;
    date: string;
}

export interface ExpenseQuery {
    search?: string;
    category?: string; // An ID, or "none"
    date_from?: string;
    date_to?: string;
    ordering?: string;
    page?: number;
    page_size?: number;
}

export interface ExpensePage {
    count: number; // All matches, not only this page
    total_amount: string;
    page: number;
    pages: number;
    results: Expense[];
}

export interface DayAmount {
    date: string;
    amount: string;
}

export interface Summary {
    month: string; // YYYY-MM
    earliest_date: string | null; // Of all expenses. Null without any
    count: number;
    categories: { category: string | null; amount: string }[]; // Highest first
    days: DayAmount[]; // For the month and the 5 before it
}

// Leaves out empty filters
const toParams = (query: ExpenseQuery) =>
    Object.fromEntries(Object.entries(query).filter(([, value]) => value));

const expensesApi = api.injectEndpoints({
    endpoints: (build) => ({
        getExpenses: build.query<ExpensePage, ExpenseQuery>({
            query: (query) => ({
                url: "/api/expenses/",
                params: toParams(query),
            }),
            providesTags: ["Expense"],
        }),
        getSummary: build.query<Summary, string>({
            query: (month) => ({
                url: "/api/expenses/summary/",
                params: { month },
            }),
            providesTags: ["Expense"],
        }),
        // Each change below makes the queries above load again
        addExpense: build.mutation<Expense, ExpenseInput>({
            query: (body) => ({ url: "/api/expenses/", method: "POST", body }),
            invalidatesTags: ["Expense"],
        }),
        updateExpense: build.mutation<Expense, ExpenseInput & { id: number }>({
            query: ({ id, ...body }) => ({
                url: `/api/expenses/${id}/`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Expense"],
        }),
        deleteExpense: build.mutation<void, number>({
            query: (id) => ({
                url: `/api/expenses/delete/${id}/`,
                method: "DELETE",
            }),
            invalidatesTags: ["Expense"],
        }),
    }),
});

export const {
    useGetExpensesQuery,
    useGetSummaryQuery,
    useAddExpenseMutation,
    useUpdateExpenseMutation,
    useDeleteExpenseMutation,
} = expensesApi;
