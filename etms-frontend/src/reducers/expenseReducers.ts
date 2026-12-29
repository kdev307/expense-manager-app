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
import type { Expense } from "../types";

interface ExpenseState {
    expenses: Expense[];
    loading: boolean;
    error: string | null;
}

type ExpenseAction =
    | {
          type:
              | typeof EXPENSE_LIST_REQUEST
              | typeof EXPENSE_CREATE_REQUEST
              | typeof EXPENSE_UPDATE_REQUEST
              | typeof EXPENSE_DELETE_REQUEST;
      }
    | { type: typeof EXPENSE_LIST_SUCCESS; payload: Expense[] }
    | {
          type: typeof EXPENSE_CREATE_SUCCESS | typeof EXPENSE_UPDATE_SUCCESS;
          payload: Expense;
      }
    | { type: typeof EXPENSE_DELETE_SUCCESS; payload: number }
    | {
          type:
              | typeof EXPENSE_LIST_FAIL
              | typeof EXPENSE_CREATE_FAIL
              | typeof EXPENSE_UPDATE_FAIL
              | typeof EXPENSE_DELETE_FAIL;
          payload: string;
      };

const initialState: ExpenseState = {
    expenses: [],
    loading: false,
    error: null,
};

export const expenseReducer = (
    state = initialState,
    action: ExpenseAction
): ExpenseState => {
    switch (action.type) {
        case EXPENSE_LIST_REQUEST:
        case EXPENSE_CREATE_REQUEST:
        case EXPENSE_UPDATE_REQUEST:
        case EXPENSE_DELETE_REQUEST:
            return { ...state, loading: true, error: null };

        case EXPENSE_LIST_SUCCESS:
            return { ...state, loading: false, expenses: action.payload };

        case EXPENSE_CREATE_SUCCESS:
            return {
                ...state,
                loading: false,
                expenses: [...state.expenses, action.payload],
            };

        case EXPENSE_UPDATE_SUCCESS:
            return {
                ...state,
                loading: false,
                expenses: state.expenses.map((expense) =>
                    expense.id === action.payload.id ? action.payload : expense
                ),
            };

        case EXPENSE_DELETE_SUCCESS:
            return {
                ...state,
                loading: false,
                expenses: state.expenses.filter(
                    (expense) => expense.id !== action.payload
                ),
            };

        case EXPENSE_LIST_FAIL:
        case EXPENSE_CREATE_FAIL:
        case EXPENSE_UPDATE_FAIL:
        case EXPENSE_DELETE_FAIL:
            return { ...state, loading: false, error: action.payload };

        default:
            return state;
    }
};
