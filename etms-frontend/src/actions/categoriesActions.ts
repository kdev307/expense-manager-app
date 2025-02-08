import API from "../../api";
import {
    CATEGORY_LIST_REQUEST,
    CATEGORY_LIST_SUCCESS,
    CATEGORY_LIST_FAIL,
} from "../constants/categoriesConstants";
import { getAuthHeaders } from "../../api";

export const listCategories = () => async (dispatch) => {
    try {
        dispatch({ type: CATEGORY_LIST_REQUEST });

        const { data } = await API.get("/api/categories/", {
            headers: getAuthHeaders(),
        });

        dispatch({ type: CATEGORY_LIST_SUCCESS, payload: data });
    } catch (error: any) {
        dispatch({
            type: CATEGORY_LIST_FAIL,
            payload:
                error.response?.data?.message || "Failed to fetch categories",
        });
    }
};
