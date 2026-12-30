import { api } from "@/app/api";

export type Access = "report" | "view" | "manage";
export type Direction = "share" | "request";

export interface Connection {
    id: number;
    direction: Direction;
    access: Access;
    my_role: "owner" | "viewer"; // Owner when it is about the user's expenses
    person: string; // Email of the other person
    is_accepted: boolean;
    is_paused: boolean; // Whoever set it up no longer has premium
    account: number | null; // Set when the user can open the account
}

export interface Invitation {
    direction: Direction;
    access: Access;
    email: string;
    sender: string;
    is_accepted: boolean;
    needs_account: boolean;
}

interface InviteRequest {
    direction: Direction;
    email: string;
    access: Access;
}

const sharingApi = api.injectEndpoints({
    endpoints: (build) => ({
        getConnections: build.query<Connection[], void>({
            query: () => "/api/connections/",
            providesTags: ["Connection"],
        }),
        invite: build.mutation<Connection, InviteRequest>({
            query: (body) => ({
                url: "/api/connections/",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Connection"],
        }),
        endConnection: build.mutation<void, number>({
            query: (id) => ({
                url: `/api/connections/${id}/`,
                method: "DELETE",
            }),
            invalidatesTags: ["Connection"],
        }),
        getInvitation: build.query<Invitation, string>({
            query: (token) => `/api/invitations/${token}/`,
            providesTags: ["Connection"],
        }),
        acceptInvitation: build.mutation<Invitation, string>({
            query: (token) => ({
                url: `/api/invitations/${token}/`,
                method: "POST",
            }),
            invalidatesTags: (_, error) => (error ? [] : ["Connection"]),
        }),
        // The invitation no longer exists afterwards, so nothing reloads it
        declineInvitation: build.mutation<void, string>({
            query: (token) => ({
                url: `/api/invitations/${token}/`,
                method: "DELETE",
            }),
        }),
        sendReport: build.mutation<void, string>({
            query: (month) => ({
                url: "/api/reports/send/",
                method: "POST",
                body: { month },
            }),
        }),
    }),
});

export const {
    useGetConnectionsQuery,
    useInviteMutation,
    useEndConnectionMutation,
    useGetInvitationQuery,
    useAcceptInvitationMutation,
    useDeclineInvitationMutation,
    useSendReportMutation,
} = sharingApi;
