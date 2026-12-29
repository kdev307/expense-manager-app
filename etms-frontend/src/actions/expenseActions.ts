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
import type { AppThunk } from "../store";
import { getErrorMessage } from "../utils/errors";

// Fetch all expenses
export const listExpenses = (): AppThunk<Promise<void>> => async (dispatch) => {
    try {
        dispatch({ type: EXPENSE_LIST_REQUEST });

        const { data } = await API.get("/api/expenses/", {
            headers: getAuthHeaders(),
        });

        dispatch({ type: EXPENSE_LIST_SUCCESS, payload: data });
    } catch (error) {
        dispatch({
            type: EXPENSE_LIST_FAIL,
            payload:
                getErrorMessage(error, "Failed to fetch expenses"),
        });
    }
};

// Create an expense
export const createExpense =
    (
        title: string,
        category: number,
        amount: number
    ): AppThunk<Promise<void>> =>
    async (dispatch) => {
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
        } catch (error) {
            dispatch({
                type: EXPENSE_CREATE_FAIL,
                payload:
                    getErrorMessage(error, "Failed to create expense"),
            });
        }
    };

// Update an expense
export const updateExpense =
    (
        id: number,
        title: string,
        category: number,
        amount: number
    ): AppThunk<Promise<void>> =>
    async (dispatch) => {
        try {
            dispatch({ type: EXPENSE_UPDATE_REQUEST });

            const { data } = await API.put(
                `/api/expenses/${id}/`,
                { title, category, amount },
                { headers: getAuthHeaders() }
            );

            dispatch({ type: EXPENSE_UPDATE_SUCCESS, payload: data });
            dispatch(listExpenses());
        } catch (error) {
            dispatch({
                type: EXPENSE_UPDATE_FAIL,
                payload:
                    getErrorMessage(error, "Failed to update expense"),
            });
        }
    };

// Delete an expense
export const deleteExpense = (id: number): AppThunk<Promise<void>> => async (dispatch) => {
    try {
        dispatch({ type: EXPENSE_DELETE_REQUEST });

        await API.delete(`/api/expenses/delete/${id}/`, {
            headers: getAuthHeaders(),
        });

        dispatch({ type: EXPENSE_DELETE_SUCCESS, payload: id });
        dispatch(listExpenses());
    } catch (error) {
        dispatch({
            type: EXPENSE_DELETE_FAIL,
            payload:
                getErrorMessage(error, "Failed to delete expense"),
        });
    }
};
