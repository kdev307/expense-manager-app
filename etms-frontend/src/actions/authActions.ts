import {
    AUTH_LOGIN_REQUEST,
    AUTH_LOGIN_SUCCESS,
    AUTH_LOGIN_FAIL,
    AUTH_LOGOUT,
    AUTH_SIGNUP_FAIL,
    AUTH_SIGNUP_SUCCESS,
    AUTH_SIGNUP_REQUEST,
} from "../constants/authConstants";
import API from "../../api";

export const signupUser =
    (firstName: string, lastName: string, email: string, password: string) =>
    async (dispatch) => {
        try {
            dispatch({ type: AUTH_SIGNUP_REQUEST });

            const requestData = {
                first_name: firstName,
                last_name: lastName,
                username: email,
                email,
                password,
            };

            const { data, status } = await API.post(
                `/users/register/`,
                requestData
            );

            if (status === 201) {
                dispatch({ type: AUTH_SIGNUP_SUCCESS, payload: data });
                return status;
            }
        } catch (error: any) {
            dispatch({
                type: AUTH_SIGNUP_FAIL,
                payload: error.response?.data?.message || "Signup failed",
            });
        }
    };

export const loginUser =
    (email: string, password: string) => async (dispatch) => {
        try {
            dispatch({ type: AUTH_LOGIN_REQUEST });

            const { data } = await API.post(`/users/login/`, {
                username: email,
                password,
            });

            // Store token
            localStorage.setItem("access", data.access);
            localStorage.setItem("refresh", data.refresh);
            localStorage.setItem("userInfo", JSON.stringify(data));

            dispatch({ type: AUTH_LOGIN_SUCCESS, payload: data });
        } catch (error: any) {
            dispatch({
                type: AUTH_LOGIN_FAIL,
                payload: error.response?.data?.message || "Login failed",
            });
        }
    };

export const logoutUser = () => (dispatch) => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("userInfo");
    dispatch({ type: AUTH_LOGOUT });
};
