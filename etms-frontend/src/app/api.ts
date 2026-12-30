import {
    createApi,
    fetchBaseQuery,
    type BaseQueryApi,
    type BaseQueryFn,
    type FetchArgs,
    type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import authSlice, {
    loggedOut,
    selectSession,
    tokensRefreshed,
} from "../features/auth/authSlice";

type AuthRootState = { auth: ReturnType<typeof authSlice.getInitialState> };

const getSession = (api: Pick<BaseQueryApi, "getState">) =>
    selectSession(api.getState() as AuthRootState);

const baseUrl = import.meta.env.VITE_API_BASE_URL;
const publicQuery = fetchBaseQuery({ baseUrl });
const authorizedQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, api) => {
        const session = getSession(api);
        if (session) headers.set("Authorization", `Bearer ${session.access}`);
        return headers;
    },
});

// Requests that fail together share one refresh
let refreshing: Promise<boolean> | null = null;

async function refreshTokens(api: BaseQueryApi): Promise<boolean> {
    const session = getSession(api);
    if (!session) return false;

    // Not tied to the first request's abort signal, as others may be waiting
    const { data, error } = await publicQuery(
        {
            url: "/users/token/refresh/",
            method: "POST",
            body: { refresh: session.refresh },
        },
        { ...api, signal: new AbortController().signal },
        {}
    );
    // Ignore the answer if the user logged out or switched account meanwhile
    if (getSession(api)?.refresh !== session.refresh) return false;

    if (data) {
        api.dispatch(
            tokensRefreshed(data as { access: string; refresh?: string })
        );
        return true;
    }
    // Only a rejected token ends the session, not a network problem
    if (error?.status === 401) api.dispatch(loggedOut());
    return false;
}

const baseQuery: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    const usedToken = getSession(api)?.access;
    if (!usedToken) return publicQuery(args, api, extraOptions);

    const result = await authorizedQuery(args, api, extraOptions);
    if (result.error?.status !== 401) return result;

    // Another request may already have refreshed the token
    if (getSession(api)?.access === usedToken) {
        refreshing ??= refreshTokens(api).finally(() => (refreshing = null));
        if (!(await refreshing)) return result;
    }
    return getSession(api)
        ? authorizedQuery(args, api, extraOptions)
        : result;
};

// Features add their own endpoints with api.injectEndpoints
export const api = createApi({
    baseQuery,
    tagTypes: ["Expense", "Profile", "Connection"],
    endpoints: () => ({}),
});
