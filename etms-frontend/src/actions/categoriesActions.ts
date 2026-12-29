import API from "../../api";
import {
    CATEGORY_LIST_REQUEST,
    CATEGORY_LIST_SUCCESS,
    CATEGORY_LIST_FAIL,
} from "../constants/categoriesConstants";
import { getAuthHeaders } from "../../api";
import type { AppThunk } from "../store";
import { getErrorMessage } from "../utils/errors";

export const listCategories = (): AppThunk<Promise<void>> => async (dispatch) => {
    try {
        dispatch({ type: CATEGORY_LIST_REQUEST });

        const { data } = await API.get("/api/categories/", {
            headers: getAuthHeaders(),
        });

        dispatch({ type: CATEGORY_LIST_SUCCESS, payload: data });
    } catch (error) {
        dispatch({
            type: CATEGORY_LIST_FAIL,
            payload:
                getErrorMessage(error, "Failed to fetch categories"),
        });
    }
};
