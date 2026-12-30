import { api } from "@/app/api";
import { loggedIn, userUpdated } from "../auth/authSlice";
import type { Session, User } from "../auth/session";

export interface Profile extends User {
    first_name: string;
    last_name: string;
    has_password: boolean; // False for accounts that only use Google
    uses_google: boolean;
    can_upgrade: boolean;
    monthly_report: boolean;
    date_joined: string;
}

interface UpdateProfileRequest {
    first_name?: string;
    last_name?: string;
    email?: string;
    monthly_report?: boolean;
    current_password?: string; // Needed to change the email
}

interface ChangePasswordRequest {
    current_password?: string;
    new_password: string;
}

const profileApi = api.injectEndpoints({
    endpoints: (build) => ({
        getProfile: build.query<Profile, void>({
            query: () => "/users/profile/",
            providesTags: ["Profile"],
        }),
        updateProfile: build.mutation<Profile, UpdateProfileRequest>({
            query: (body) => ({
                url: "/users/profile/",
                method: "PATCH",
                body,
            }),
            invalidatesTags: (_, error) => (error ? [] : ["Profile"]),
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    const { id, username, email, name, role } = (
                        await queryFulfilled
                    ).data;
                    dispatch(userUpdated({ id, username, email, name, role }));
                } catch {
                    // The form shows the error
                }
            },
        }),
        setPremium: build.mutation<User, boolean>({
            query: (enabled) => ({
                url: "/users/premium/",
                method: enabled ? "POST" : "DELETE",
            }),
            // Premium also decides which connections work
            invalidatesTags: (_, error) =>
                error ? [] : ["Profile", "Connection"],
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    dispatch(userUpdated((await queryFulfilled).data));
                } catch {
                    // The page shows the error
                }
            },
        }),
        // Logs out other devices, and returns a new session for this one
        changePassword: build.mutation<Session, ChangePasswordRequest>({
            query: (body) => ({
                url: "/users/password/",
                method: "POST",
                body,
            }),
            invalidatesTags: (_, error) => (error ? [] : ["Profile"]),
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    dispatch(loggedIn((await queryFulfilled).data));
                } catch {
                    // The form shows the error
                }
            },
        }),
    }),
});

export const {
    useGetProfileQuery,
    useUpdateProfileMutation,
    useSetPremiumMutation,
    useChangePasswordMutation,
} = profileApi;
