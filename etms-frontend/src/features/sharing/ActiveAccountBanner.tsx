import { Eye } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { accountClosed, selectActiveAccount } from "./activeAccountSlice";

function ActiveAccountBanner() {
    const account = useAppSelector(selectActiveAccount);
    const dispatch = useAppDispatch();
    if (!account) return null;

    return (
        <div
            role="status"
            className="border-b bg-primary text-sm text-primary-foreground"
        >
            <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
                <Eye className="size-4 shrink-0" />
                <p className="min-w-0 flex-1 truncate">
                    {account.canEdit ? "Managing" : "Viewing"} the account of{" "}
                    {account.person}
                </p>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => dispatch(accountClosed())}
                >
                    Back to mine
                </Button>
            </div>
        </div>
    );
}

export default ActiveAccountBanner;
