import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
} from "@/components/ui/card";

interface AuthCardProps {
    title: string;
    description: string;
    children: ReactNode;
    footer: { text: string; link: string; to: string };
}

function AuthCard({ title, description, children, footer }: AuthCardProps) {
    // Remembers the page to open after logging in, also when signing up first
    const { state } = useLocation();

    return (
        <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 py-10">
            <div className="absolute top-3 right-3">
                <ThemeToggle />
            </div>
            <Logo />
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <h1 className="text-xl font-semibold">{title}</h1>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>{children}</CardContent>
            </Card>
            <p className="text-sm text-muted-foreground">
                {footer.text}{" "}
                <Link
                    to={footer.to}
                    state={state}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                >
                    {footer.link}
                </Link>
            </p>
        </main>
    );
}

export default AuthCard;
