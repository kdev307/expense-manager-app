import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
    Icon: LucideIcon;
    title: string;
    description: string;
    children?: ReactNode;
}

function EmptyState({ Icon, title, description, children }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <span className="mb-2 rounded-full bg-accent p-3 text-accent-foreground">
                <Icon className="size-6" />
            </span>
            <p className="font-medium">{title}</p>
            <p className="max-w-sm text-sm text-muted-foreground">
                {description}
            </p>
            {children && <div className="mt-3">{children}</div>}
        </div>
    );
}

export default EmptyState;
