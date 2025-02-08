import {
    AUTH_LOGIN_REQUEST,
    AUTH_LOGIN_SUCCESS,
    AUTH_LOGIN_FAIL,
    AUTH_LOGOUT,
    AUTH_SIGNUP_REQUEST,
    AUTH_SIGNUP_SUCCESS,
    AUTH_SIGNUP_FAIL,
} from "../constants/authConstants";

const initialState = {
    userInfo: null,
    loading: false,
    error: null,
};

export const authReducer = (state = initialState, action: any) => {
    switch (action.type) {
        case AUTH_LOGIN_REQUEST:
        case AUTH_SIGNUP_REQUEST:
            return { ...state, loading: true, error: null };

        case AUTH_LOGIN_SUCCESS:
            return { ...state, loading: false, userInfo: action.payload };
        case AUTH_SIGNUP_SUCCESS:
            return { ...state, loading: false };

        case AUTH_LOGIN_FAIL:
        case AUTH_SIGNUP_FAIL:
            return { ...state, loading: false, error: action.payload };

        case AUTH_LOGOUT:
            return { ...state, userInfo: null, error: null };

        default:
            return state;
    }
};
