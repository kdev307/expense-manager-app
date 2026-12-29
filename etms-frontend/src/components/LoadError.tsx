import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import EmptyState from "./EmptyState";

interface LoadErrorProps {
    title: string;
    isRetrying: boolean;
    onRetry: () => void;
}

function LoadError({ title, isRetrying, onRetry }: LoadErrorProps) {
    return (
        <Card>
            <EmptyState
                Icon={CircleAlert}
                title={title}
                description="Check your connection and try again."
            >
                <Button
                    variant="outline"
                    disabled={isRetrying}
                    onClick={onRetry}
                >
                    Try again
                </Button>
            </EmptyState>
        </Card>
    );
}

export default LoadError;
