import { BadgeCheck, LogOut, Share2, UserRound } from "lucide-react";
import { Link } from "react-router";
import { useAppDispatch } from "@/app/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { loggedOut } from "./authSlice";
import { stopAutoLogin } from "./devLogin";
import { hasPremium, type User } from "./session";

const roleLabels = { admin: "Admin", premium: "Premium", normal: null };

function AccountMenu({ user }: { user: User }) {
    const dispatch = useAppDispatch();
    const logOut = () => {
        stopAutoLogin();
        dispatch(loggedOut());
    };
    const roleLabel = roleLabels[user.role];
    const initials = user.name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        size="icon"
                        aria-label="Account menu"
                        className="rounded-full text-xs"
                    />
                }
            >
                {initials}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal">
                        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                            {user.name}
                            {roleLabel && <Badge>{roleLabel}</Badge>}
                        </span>
                        <span className="break-all">{user.email}</span>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link to="/profile" />}>
                    <UserRound />
                    Profile
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link to="/sharing" />}>
                    <Share2 />
                    Sharing
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link to="/premium" />}>
                    <BadgeCheck />
                    {hasPremium(user) ? "Premium" : "Get Premium"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logOut}>
                    <LogOut />
                    Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export default AccountMenu;
