import type { ReactNode } from "react";
import { Link } from "react-router";
import { useAppSelector } from "@/app/hooks";
import LoadError from "@/components/LoadError";
import { buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { selectUser } from "../auth/authSlice";
import { hasPremium } from "../auth/session";
import ConnectionList from "./ConnectionList";
import InviteForm from "./InviteForm";
import ReportSettings from "./ReportSettings";
import { useGetConnectionsQuery, type Connection } from "./sharingApi";

function SharingPage() {
    const user = useAppSelector(selectUser);
    const isPremium = user !== null && hasPremium(user);
    const { data, isError, isFetching, refetch } = useGetConnectionsQuery();
    const withRole = (role: Connection["my_role"]) =>
        (data ?? []).filter(({ my_role }) => my_role === role);

    return (
        <div className="mx-auto grid w-full max-w-2xl gap-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Sharing
                </h1>
                <p className="text-sm text-muted-foreground">
                    Share your expenses, or help someone manage theirs.
                </p>
            </div>
            {!isPremium && (
                <Card>
                    <CardHeader>
                        <CardTitle>Invite people with Premium</CardTitle>
                        <CardDescription>
                            You can always accept invitations. Sending them and
                            monthly reports need Premium.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link to="/premium" className={buttonVariants()}>
                            See Premium
                        </Link>
                    </CardContent>
                </Card>
            )}
            {isPremium && (
                <Section
                    title="Monthly report"
                    description="Your total and spending by category, sent at the start of the next month."
                >
                    <ReportSettings />
                </Section>
            )}
            {isError && !data ? (
                <LoadError
                    title="Could not load who you share with"
                    isRetrying={isFetching}
                    onRetry={refetch}
                />
            ) : !data ? (
                <Skeleton className="h-64" />
            ) : (
                <>
                    <Section
                        title="Who can follow your expenses"
                        description="They get an email and must accept first. Reports also work for people without an account."
                    >
                        {isPremium && <InviteForm direction="share" />}
                        <Connections
                            connections={withRole("owner")}
                            empty="Nobody. Only you see your expenses."
                        />
                    </Section>
                    <Section
                        title="Accounts you follow"
                        description="For example, those of your children. The owner must accept first, and can stop it at any time."
                    >
                        {isPremium && <InviteForm direction="request" />}
                        <Connections
                            connections={withRole("viewer")}
                            empty="None yet."
                        />
                    </Section>
                </>
            )}
        </div>
    );
}

interface SectionProps {
    title: string;
    description: string;
    children: ReactNode;
}

function Section({ title, description, children }: SectionProps) {
    return (
        <Card role="region" aria-label={title}>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5">{children}</CardContent>
        </Card>
    );
}

interface ConnectionsProps {
    connections: Connection[];
    empty: string;
}

const Connections = ({ connections, empty }: ConnectionsProps) =>
    connections.length > 0 ? (
        <ConnectionList connections={connections} />
    ) : (
        <p className="text-sm text-muted-foreground">{empty}</p>
    );

export default SharingPage;
