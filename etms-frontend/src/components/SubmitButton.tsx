import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type SubmitButtonProps = ComponentProps<typeof Button> & { pending: boolean };

function SubmitButton({ pending, children, ...props }: SubmitButtonProps) {
    return (
        <Button type="submit" disabled={pending} {...props}>
            {pending && <Spinner />}
            {children}
        </Button>
    );
}

export default SubmitButton;
