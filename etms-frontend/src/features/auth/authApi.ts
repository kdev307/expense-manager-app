import { api } from "../../app/api";
import { loggedIn } from "./authSlice";
import type { Session } from "./session";

interface SignUpRequest {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
}

async function startSession(
    _: unknown,
    {
        dispatch,
        queryFulfilled,
    }: {
        dispatch: (action: ReturnType<typeof loggedIn>) => unknown;
        queryFulfilled: Promise<{ data: Session }>;
    }
) {
    try {
        dispatch(loggedIn((await queryFulfilled).data));
    } catch {
        // The form shows the error
    }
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
            onQueryStarted: startSession,
        }),
        // The client ID is null when Google sign-in is not set up
        getGoogleConfig: build.query<{ client_id: string | null }, void>({
            query: () => "/users/google/",
        }),
        logInWithGoogle: build.mutation<
            Session,
            { credential: string; password?: string }
        >({
            query: (body) => ({ url: "/users/google/", method: "POST", body }),
            onQueryStarted: startSession,
        }),
    }),
});

export const {
    useSignUpMutation,
    useLogInMutation,
    useGetGoogleConfigQuery,
    useLogInWithGoogleMutation,
} = authApi;
