import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAppDispatch } from "@/app/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { accountOpened } from "./activeAccountSlice";
import { useEndConnectionMutation, type Connection } from "./sharingApi";

const descriptions = {
    owner: {
        report: "Gets your monthly report",
        view: "Sees your expenses and gets your monthly report",
        manage: "Sees and changes your expenses, and gets your monthly report",
    },
    viewer: {
        report: "You get their monthly report",
        view: "You see their expenses and get their monthly report",
        manage: "You see and change their expenses, and get their monthly report",
    },
};

function ConnectionList({ connections }: { connections: Connection[] }) {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [endConnection, { isLoading }] = useEndConnectionMutation();

    const open = (id: number, { person, access }: Connection) => {
        dispatch(accountOpened({ id, person, canEdit: access === "manage" }));
        navigate("/");
    };
    const remove = async ({ id }: Connection) => {
        const { error } = await endConnection(id);
        if (error) toast.error("Could not remove this. Please try again.");
    };

    return (
        <ul className="divide-y rounded-lg border">
            {connections.map((connection) => {
                const { id, person, access, my_role, account } = connection;
                return (
                    <li
                        key={id}
                        className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5"
                    >
                        <div className="min-w-48 flex-1">
                            <p className="flex items-center gap-2 text-sm font-medium">
                                <span className="truncate">{person}</span>
                                {!connection.is_accepted ? (
                                    <Badge variant="secondary">Invited</Badge>
                                ) : (
                                    connection.is_paused && (
                                        <Badge variant="secondary">
                                            Paused
                                        </Badge>
                                    )
                                )}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {descriptions[my_role][access]}
                            </p>
                        </div>
                        {account !== null && (
                            <Button
                                variant="outline"
                                aria-label={`Open the account of ${person}`}
                                onClick={() => open(account, connection)}
                            >
                                Open
                            </Button>
                        )}
                        <Button
                            variant="ghost"
                            aria-label={`Remove ${person}`}
                            disabled={isLoading}
                            onClick={() => remove(connection)}
                        >
                            Remove
                        </Button>
                    </li>
                );
            })}
        </ul>
    );
}

export default ConnectionList;
