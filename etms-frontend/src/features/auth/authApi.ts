import { api } from "../../app/api";
import { loggedIn } from "./authSlice";
import type { Session } from "./session";

interface SignUpRequest {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
}

const authApi = api.injectEndpoints({
    endpoints: (build) => ({
        signUp: build.mutation<void, SignUpRequest>({
            query: (body) => ({
                url: "/users/register/",
                method: "POST",
                body,
            }),
        }),
        logIn: build.mutation<Session, { email: string; password: string }>({
            query: ({ email, password }) => ({
                url: "/users/login/",
                method: "POST",
                body: { username: email, password },
            }),
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(loggedIn(data));
                } catch {
                    // The form shows the error
                }
            },
        }),
    }),
});

export const { useSignUpMutation, useLogInMutation } = authApi;
