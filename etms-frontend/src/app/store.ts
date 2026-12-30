import {
    configureStore,
    createListenerMiddleware,
    isAnyOf,
} from "@reduxjs/toolkit";
import authSlice, {
    loggedIn,
    loggedOut,
    selectSession,
    tokensRefreshed,
    userUpdated,
} from "../features/auth/authSlice";
import { saveSession } from "../features/auth/session";
import activeAccountSlice from "../features/sharing/activeAccountSlice";
import { api } from "./api";

const listener = createListenerMiddleware();

export const store = configureStore({
    reducer: {
        [authSlice.name]: authSlice.reducer,
        [activeAccountSlice.name]: activeAccountSlice.reducer,
        [api.reducerPath]: api.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .prepend(listener.middleware)
            .concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

listener.startListening({
    matcher: isAnyOf(loggedIn, loggedOut, tokensRefreshed, userUpdated),
    effect: (action, { dispatch, getState }) => {
        saveSession(selectSession(getState() as RootState));
        // Never show one user's cached data to the next
        if (loggedOut.match(action)) dispatch(api.util.resetApiState());
    },
});
