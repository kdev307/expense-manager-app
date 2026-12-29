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

const expensesApi = api.injectEndpoints({
    endpoints: (build) => ({
        getExpenses: build.query<Expense[], void>({
            query: () => "/api/expenses/",
            providesTags: ["Expense"],
        }),
        // Each change below makes getExpenses load again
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
    useAddExpenseMutation,
    useUpdateExpenseMutation,
    useDeleteExpenseMutation,
} = expensesApi;
