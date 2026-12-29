import {
    CATEGORY_LIST_REQUEST,
    CATEGORY_LIST_SUCCESS,
    CATEGORY_LIST_FAIL,
} from "../constants/categoriesConstants";
import type { Category } from "../types";

interface CategoryState {
    categories: Category[];
    loading: boolean;
    error: string | null;
}

type CategoryAction =
    | { type: typeof CATEGORY_LIST_REQUEST }
    | { type: typeof CATEGORY_LIST_SUCCESS; payload: Category[] }
    | { type: typeof CATEGORY_LIST_FAIL; payload: string };

const initialState: CategoryState = {
    categories: [],
    loading: false,
    error: null,
};

export const categoryReducer = (
    state = initialState,
    action: CategoryAction
): CategoryState => {
    switch (action.type) {
        case CATEGORY_LIST_REQUEST:
            return { ...state, loading: true, error: null };

        case CATEGORY_LIST_SUCCESS:
            return { ...state, loading: false, categories: action.payload };

        case CATEGORY_LIST_FAIL:
            return { ...state, loading: false, error: action.payload };

        default:
            return state;
    }
};
