import type { ComponentProps } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type TextFieldProps = ComponentProps<typeof Input> & {
    id: string;
    label: string;
    error?: { message?: string };
};

function TextField({ id, label, error, ...props }: TextFieldProps) {
    return (
        <Field data-invalid={!!error}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Input
                id={id}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                {...props}
            />
            <FieldError id={`${id}-error`}>{error?.message}</FieldError>
        </Field>
    );
}

export default TextField;
