import { Users } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { Card } from "@/components/ui/card";

function ManageFriendsPage() {
    return (
        <>
            <h1 className="mb-6 text-2xl font-semibold tracking-tight">
                Friends
            </h1>
            <Card>
                <EmptyState
                    Icon={Users}
                    title="Coming soon"
                    description="You will be able to manage your friends here."
                />
            </Card>
        </>
    );
}

export default ManageFriendsPage;
