import { Check, Minus } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { useAppSelector } from "@/app/hooks";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { selectUser } from "../auth/authSlice";
import { hasPremium } from "../auth/session";
import { useGetProfileQuery, useSetPremiumMutation } from "../profile/profileApi";

const features = [
    { name: "Unlimited expenses, search and charts", isFree: true },
    { name: "Accept invitations to accounts and reports", isFree: true },
    { name: "Your monthly report by email" },
    { name: "Share your report or account with others" },
    { name: "Manage the accounts of family members" },
    { name: "Export your expenses as CSV" },
    { name: "Budgets, own categories and recurring expenses", isPlanned: true },
];

function PremiumPage() {
    const user = useAppSelector(selectUser);
    const { data: profile } = useGetProfileQuery();
    const [setPremium, { isLoading }] = useSetPremiumMutation();
    const isPremium = user !== null && hasPremium(user);

    const change = async (enabled: boolean) => {
        const { error } = await setPremium(enabled);
        if (error) toast.error("That did not work. Please try again.");
        else
            toast.success(
                enabled ? "Welcome to Premium" : "You are back on the free plan"
            );
    };

    return (
        <div className="mx-auto grid w-full max-w-2xl gap-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    {isPremium ? "You have Premium" : "Get Premium"}
                </h1>
                <p className="text-sm text-muted-foreground">
                    Reports, sharing and family accounts. Everything free today
                    stays free.
                </p>
            </div>
            <Card className="py-0">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="px-4 py-3 text-left font-medium">
                                What you get
                            </th>
                            <th className="w-20 py-3 font-medium">Free</th>
                            <th className="w-24 py-3 font-medium">Premium</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {features.map(({ name, isFree, isPlanned }) => (
                            <tr key={name}>
                                <td className="px-4 py-3">{name}</td>
                                <td>
                                    <Included value={!!isFree} />
                                </td>
                                <td className="text-center">
                                    {isPlanned ? (
                                        <Badge variant="secondary">Soon</Badge>
                                    ) : (
                                        <Included value />
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
            <div className="flex flex-wrap items-center gap-3">
                {isPremium ? (
                    <>
                        <Link to="/sharing" className={buttonVariants()}>
                            Set up sharing and reports
                        </Link>
                        {user.role === "premium" && (
                            <Button
                                variant="outline"
                                disabled={isLoading}
                                onClick={() => change(false)}
                            >
                                Switch to free
                            </Button>
                        )}
                    </>
                ) : (
                    profile && (
                        <>
                            <Button
                                disabled={!profile.can_upgrade || isLoading}
                                onClick={() => change(true)}
                            >
                                {isLoading && <Spinner />}
                                Upgrade
                            </Button>
                            <p className="text-sm text-muted-foreground">
                                {profile.can_upgrade
                                    ? "This is a demo, so it costs nothing."
                                    : "Premium is not available yet."}
                            </p>
                        </>
                    )
                )}
            </div>
            {isPremium && user.role === "premium" && (
                <p className="text-sm text-muted-foreground">
                    On the free plan, reports and everything you share are
                    paused until you upgrade again.
                </p>
            )}
        </div>
    );
}

function Included({ value }: { value: boolean }) {
    const Icon = value ? Check : Minus;
    return (
        <>
            <Icon
                aria-hidden
                className={`mx-auto size-4 ${value ? "" : "text-muted-foreground"}`}
            />
            <span className="sr-only">{value ? "Included" : "Not included"}</span>
        </>
    );
}

export default PremiumPage;
