import API, { getAuthHeaders } from "../../api";
import {
    EXPENSE_LIST_REQUEST,
    EXPENSE_LIST_SUCCESS,
    EXPENSE_LIST_FAIL,
    EXPENSE_CREATE_REQUEST,
    EXPENSE_CREATE_SUCCESS,
    EXPENSE_CREATE_FAIL,
    EXPENSE_UPDATE_REQUEST,
    EXPENSE_UPDATE_SUCCESS,
    EXPENSE_UPDATE_FAIL,
    EXPENSE_DELETE_REQUEST,
    EXPENSE_DELETE_SUCCESS,
    EXPENSE_DELETE_FAIL,
} from "../constants/expenseConstants";

// Fetch all expenses
export const listExpenses = () => async (dispatch) => {
    try {
        dispatch({ type: EXPENSE_LIST_REQUEST });

        const { data } = await API.get("/api/expenses/", {
            headers: getAuthHeaders(),
        });

        console.log("Fetched Expenses:", data); // Debugging

        dispatch({ type: EXPENSE_LIST_SUCCESS, payload: data });
    } catch (error: any) {
        console.error("Expense fetch failed:", error.response?.data);
        dispatch({
            type: EXPENSE_LIST_FAIL,
            payload:
                error.response?.data?.message || "Failed to fetch expenses",
        });
    }
};

// Create an expense
export const createExpense =
    (title: string, category: number, amount: number) => async (dispatch) => {
        try {
            dispatch({ type: EXPENSE_CREATE_REQUEST });

            const { data } = await API.post(
                "/api/expenses/",
                {
                    title,
                    category,
                    amount,
                },
                { headers: getAuthHeaders() }
            );

            dispatch({ type: EXPENSE_CREATE_SUCCESS, payload: data });
            dispatch(listExpenses());
        } catch (error: any) {
            dispatch({
                type: EXPENSE_CREATE_FAIL,
                payload:
                    error.response?.data?.message || "Failed to create expense",
            });
        }
    };

// Update an expense
export const updateExpense =
    (id: number, title: string, category: number, amount: number) =>
    async (dispatch) => {
        try {
            dispatch({ type: EXPENSE_UPDATE_REQUEST });

            await API.put(
                `/api/expenses/${id}/`,
                { title, category, amount },
                { headers: getAuthHeaders() }
            );

            dispatch({ type: EXPENSE_UPDATE_SUCCESS });
            dispatch(listExpenses());
        } catch (error: any) {
            dispatch({
                type: EXPENSE_UPDATE_FAIL,
                payload:
                    error.response?.data?.message || "Failed to update expense",
            });
        }
    };

// Delete an expense
export const deleteExpense = (id: number) => async (dispatch) => {
    try {
        dispatch({ type: EXPENSE_DELETE_REQUEST });

        await API.delete(`/api/expenses/delete/${id}/`, {
            headers: getAuthHeaders(),
        });

        dispatch({ type: EXPENSE_DELETE_SUCCESS });
        dispatch(listExpenses());
    } catch (error: any) {
        dispatch({
            type: EXPENSE_DELETE_FAIL,
            payload:
                error.response?.data?.message || "Failed to delete expense",
        });
    }
};
