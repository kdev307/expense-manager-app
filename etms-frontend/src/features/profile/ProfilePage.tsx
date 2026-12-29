import { CircleAlert } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import DetailsForm from "./DetailsForm";
import PasswordForm from "./PasswordForm";
import { useGetProfileQuery } from "./profileApi";

function ProfilePage() {
    const { data, isError, isFetching, refetch } = useGetProfileQuery();

    return (
        <div className="mx-auto grid w-full max-w-xl gap-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Profile
                </h1>
                <p className="text-sm text-muted-foreground">
                    {data
                        ? `Member since ${new Date(data.date_joined).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}${data.uses_google ? ", connected to Google" : ""}.`
                        : "Your account details."}
                </p>
            </div>
            {data ? (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Personal details</CardTitle>
                            <CardDescription>
                                Your email is also what you log in with.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <DetailsForm profile={data} />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Password</CardTitle>
                            <CardDescription>
                                {data.has_password
                                    ? "Changing it logs you out on your other devices."
                                    : "You log in with Google. Set a password to also log in with your email."}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <PasswordForm hasPassword={data.has_password} />
                        </CardContent>
                    </Card>
                </>
            ) : isError ? (
                <Card>
                    <EmptyState
                        Icon={CircleAlert}
                        title="Could not load your profile"
                        description="Check your connection and try again."
                    >
                        <Button
                            variant="outline"
                            disabled={isFetching}
                            onClick={() => refetch()}
                        >
                            Try again
                        </Button>
                    </EmptyState>
                </Card>
            ) : (
                <div className="grid gap-6" role="status" aria-label="Loading">
                    <Skeleton className="h-64" />
                    <Skeleton className="h-72" />
                </div>
            )}
        </div>
    );
}

export default ProfilePage;
