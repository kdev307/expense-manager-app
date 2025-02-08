import {
    CATEGORY_LIST_REQUEST,
    CATEGORY_LIST_SUCCESS,
    CATEGORY_LIST_FAIL,
} from "../constants/categoriesConstants";

const initialState = {
    categories: [],
    loading: false,
    error: null,
};

export const categoryReducer = (state = initialState, action: any) => {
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
