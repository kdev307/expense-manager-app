import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { loggedIn, loggedOut } from "../auth/authSlice";

export interface ActiveAccount {
    id: number;
    person: string; // The owner's email
    canEdit: boolean;
}

// The account whose expenses are on screen. Null is the user's own. It is not
// saved, so a reload always returns to their own account.
const activeAccountSlice = createSlice({
    name: "activeAccount",
    initialState: null as ActiveAccount | null,
    reducers: {
        accountOpened: (_, action: PayloadAction<ActiveAccount>) =>
            action.payload,
        accountClosed: () => null,
    },
    extraReducers: (builder) =>
        builder
            .addCase(loggedIn, () => null)
            .addCase(loggedOut, () => null),
    selectors: { selectActiveAccount: (state) => state },
});

export const { accountOpened, accountClosed } = activeAccountSlice.actions;
export const { selectActiveAccount } = activeAccountSlice.selectors;
export default activeAccountSlice;
