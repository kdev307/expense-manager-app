import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { loadSession, type Session, type User } from "./session";

const authSlice = createSlice({
    name: "auth",
    initialState: () => ({ session: loadSession() }),
    reducers: {
        loggedIn(state, action: PayloadAction<Session>) {
            state.session = action.payload;
        },
        tokensRefreshed(
            state,
            action: PayloadAction<{ access: string; refresh?: string }>
        ) {
            if (!state.session) return;
            state.session.access = action.payload.access;
            if (action.payload.refresh) {
                state.session.refresh = action.payload.refresh;
            }
        },
        userUpdated(state, action: PayloadAction<User>) {
            if (state.session) state.session.user = action.payload;
        },
        loggedOut(state) {
            state.session = null;
        },
    },
    selectors: {
        selectSession: (state) => state.session,
        selectUser: (state) => state.session?.user ?? null,
    },
});

export const { loggedIn, tokensRefreshed, userUpdated, loggedOut } =
    authSlice.actions;
export const { selectSession, selectUser } = authSlice.selectors;
export default authSlice;
