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

// Set to work on an account shared with the user, instead of their own
interface AccountParam {
    account?: number;
}

export interface ExpenseQuery extends AccountParam {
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
        getSummary: build.query<Summary, AccountParam & { month: string }>({
            query: ({ month, account }) => ({
                url: "/api/expenses/summary/",
                params: { month, account },
            }),
            providesTags: ["Expense"],
        }),
        // Each change below makes the queries above load again
        addExpense: build.mutation<Expense, ExpenseInput & AccountParam>({
            query: ({ account, ...body }) => ({
                url: "/api/expenses/",
                method: "POST",
                params: { account },
                body,
            }),
            invalidatesTags: ["Expense"],
        }),
        updateExpense: build.mutation<
            Expense,
            ExpenseInput & AccountParam & { id: number }
        >({
            query: ({ id, account, ...body }) => ({
                url: `/api/expenses/${id}/`,
                method: "PUT",
                params: { account },
                body,
            }),
            invalidatesTags: ["Expense"],
        }),
        deleteExpense: build.mutation<void, AccountParam & { id: number }>({
            query: ({ id, account }) => ({
                url: `/api/expenses/delete/${id}/`,
                method: "DELETE",
                params: { account },
            }),
            invalidatesTags: ["Expense"],
        }),
        // Not a query, as the file should not stay in the cache
        exportExpenses: build.mutation<string, ExpenseQuery>({
            query: (query) => ({
                url: "/api/expenses/export/",
                params: toParams(query),
                responseHandler: "text",
            }),
        }),
    }),
});

export const {
    useGetExpensesQuery,
    useGetSummaryQuery,
    useAddExpenseMutation,
    useUpdateExpenseMutation,
    useDeleteExpenseMutation,
    useExportExpensesMutation,
} = expensesApi;
