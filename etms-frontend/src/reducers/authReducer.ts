import {
    AUTH_LOGIN_REQUEST,
    AUTH_LOGIN_SUCCESS,
    AUTH_LOGIN_FAIL,
    AUTH_LOGOUT,
    AUTH_SIGNUP_REQUEST,
    AUTH_SIGNUP_SUCCESS,
    AUTH_SIGNUP_FAIL,
} from "../constants/authConstants";
import type { UserInfo } from "../types";
import { loadUserInfo } from "../utils/session";

interface AuthState {
    userInfo: UserInfo | null;
    loading: boolean;
    error: string | null;
}

type AuthAction =
    | { type: typeof AUTH_LOGIN_REQUEST | typeof AUTH_SIGNUP_REQUEST }
    | { type: typeof AUTH_LOGIN_SUCCESS; payload: UserInfo }
    | { type: typeof AUTH_SIGNUP_SUCCESS | typeof AUTH_LOGOUT }
    | {
          type: typeof AUTH_LOGIN_FAIL | typeof AUTH_SIGNUP_FAIL;
          payload: string;
      };

const initialState: AuthState = {
    userInfo: loadUserInfo(),
    loading: false,
    error: null,
};

export const authReducer = (
    state = initialState,
    action: AuthAction
): AuthState => {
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
