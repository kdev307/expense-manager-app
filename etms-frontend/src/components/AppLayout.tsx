import { LayoutDashboard, ReceiptText, Users } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router";
import AccountMenu from "@/features/auth/AccountMenu";
import ActiveAccountBanner from "@/features/sharing/ActiveAccountBanner";
import type { User } from "@/features/auth/session";
import { cn } from "@/lib/utils";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const links = [
    { to: "/", label: "Dashboard", Icon: LayoutDashboard },
    { to: "/expenses", label: "Expenses", Icon: ReceiptText },
    { to: "/manage-friends", label: "Friends", Icon: Users },
];

function AppLayout({ user }: { user: User }) {
    return (
        <div className="min-h-svh">
            <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
                <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4">
                    <Link to="/" className="mr-4 rounded-md max-sm:hidden">
                        <Logo />
                    </Link>
                    <nav aria-label="Main" className="flex gap-1">
                        {links.map(({ to, label, Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end
                                className={({ isActive }) =>
                                    cn(
                                        "flex items-center gap-2 rounded-md px-2 py-1.5 sm:px-3 text-sm font-medium text-muted-foreground hover:text-foreground",
                                        isActive &&
                                            "bg-accent text-accent-foreground hover:text-accent-foreground"
                                    )
                                }
                            >
                                <Icon className="size-4 max-sm:hidden" />
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="ml-auto flex items-center gap-1">
                        <ThemeToggle />
                        <AccountMenu user={user} />
                    </div>
                </div>
            </header>
            <ActiveAccountBanner />
            <main className="mx-auto max-w-5xl px-4 py-8">
                <Outlet />
            </main>
        </div>
    );
}

export default AppLayout;
