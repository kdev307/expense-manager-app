import { useState, type ReactNode } from "react";
import { Link, useLocation, useParams } from "react-router";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { getStatus } from "@/lib/errors";
import { loggedOut, selectUser } from "../auth/authSlice";
import { stopAutoLogin } from "../auth/devLogin";
import {
    useAcceptInvitationMutation,
    useDeclineInvitationMutation,
    useGetInvitationQuery,
    type Invitation,
} from "./sharingApi";

const effects = {
    share: {
        report: "You will get their monthly expense report by email, with totals by category.",
        view: "You will see their expenses and get their monthly report by email.",
        manage: "You will see, add, change and delete their expenses, and get their monthly report by email.",
    },
    request: {
        report: "They will get your monthly expense report by email, with totals by category.",
        view: "They will see all your expenses and get your monthly report by email.",
        manage: "They will see, add, change and delete your expenses, and get your monthly report by email.",
    },
};

// Opened from the link in an email, with or without being logged in
function InvitationPage() {
    const { token = "" } = useParams();
    const { data, error, isFetching, refetch } = useGetInvitationQuery(token);
    const [isEnded, setIsEnded] = useState(false);

    return (
        <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 py-10">
            <div className="absolute top-3 right-3">
                <ThemeToggle />
            </div>
            <Link to="/">
                <Logo />
            </Link>
            {isEnded ? (
                <Message
                    title="All done"
                    description="Nothing is shared through this invitation any more."
                />
            ) : data ? (
                <InvitationCard
                    token={token}
                    invitation={data}
                    onEnded={() => setIsEnded(true)}
                />
            ) : error && getStatus(error) === 404 ? (
                <Message
                    title="This invitation has ended"
                    description="It ran out or was withdrawn. Ask for a new one if you still need it."
                />
            ) : error ? (
                <Message
                    title="Could not load the invitation"
                    description="Check your connection and try again."
                >
                    <Button disabled={isFetching} onClick={() => refetch()}>
                        Try again
                    </Button>
                </Message>
            ) : (
                <Spinner />
            )}
        </main>
    );
}

interface InvitationCardProps {
    token: string;
    invitation: Invitation;
    onEnded: () => void;
}

function InvitationCard({ token, invitation, onEnded }: InvitationCardProps) {
    const { direction, access, sender, email, is_accepted, needs_account } =
        invitation;
    const user = useAppSelector(selectUser);
    const dispatch = useAppDispatch();
    const location = useLocation();
    const [accept, accepting] = useAcceptInvitationMutation();
    const [decline, declining] = useDeclineInvitationMutation();
    const isBusy = accepting.isLoading || declining.isLoading;

    const end = async () => {
        const { error } = await decline(token);
        if (!error) onEnded();
    };

    if (is_accepted) {
        return (
            <Message
                title="Invitation accepted"
                description={effects[direction][access]}
            >
                {user && (
                    <Link to="/sharing" className={buttonVariants()}>
                        Go to Sharing
                    </Link>
                )}
                <Button variant="outline" disabled={isBusy} onClick={end}>
                    Stop this
                </Button>
                {declining.isError && (
                    <FieldError>That did not work. Try again.</FieldError>
                )}
            </Message>
        );
    }

    const isWrongUser =
        needs_account &&
        user !== null &&
        user.email.toLowerCase() !== email.toLowerCase();
    const switchAccount = () => {
        stopAutoLogin();
        dispatch(loggedOut());
    };

    return (
        <Message
            title={
                direction === "share"
                    ? `${sender} wants to share their expenses with you`
                    : `${sender} asks for access to your expenses`
            }
            description={`${effects[direction][access]} You can stop this at any time.`}
        >
            {needs_account && !user ? (
                <>
                    <p className="text-sm">
                        Log in as <strong>{email}</strong> to accept. You can
                        create the account if you do not have one.
                    </p>
                    <Link
                        to="/login"
                        state={{ from: location }}
                        className={buttonVariants()}
                    >
                        Log in to accept
                    </Link>
                </>
            ) : isWrongUser ? (
                <>
                    <p className="text-sm">
                        This is for <strong>{email}</strong>, but you are logged
                        in as {user.email}.
                    </p>
                    <Button onClick={switchAccount}>Log out</Button>
                </>
            ) : (
                <Button disabled={isBusy} onClick={() => accept(token)}>
                    {accepting.isLoading && <Spinner />}
                    Accept
                </Button>
            )}
            <Button variant="outline" disabled={isBusy} onClick={end}>
                Decline
            </Button>
            {(accepting.isError || declining.isError) && (
                <FieldError>That did not work. Please try again.</FieldError>
            )}
        </Message>
    );
}

interface MessageProps {
    title: string;
    description: string;
    children?: ReactNode;
}

function Message({ title, description, children }: MessageProps) {
    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <h1 className="text-xl font-semibold wrap-anywhere">{title}</h1>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            {children && (
                <CardContent className="grid gap-3">{children}</CardContent>
            )}
        </Card>
    );
}

export default InvitationPage;
