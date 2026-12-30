import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";
import { getStatus, showServerErrors } from "@/lib/errors";
import { useInviteMutation, type Direction } from "./sharingApi";

const schema = z.object({
    email: z.email("Enter a valid email address."),
    access: z.enum(["report", "view", "manage"]),
});

const options = {
    share: [
        { value: "report", label: "Email them my monthly report" },
        { value: "view", label: "Let them see my expenses" },
        { value: "manage", label: "Let them see and change my expenses" },
    ],
    request: [
        { value: "manage", label: "See and change their expenses" },
        { value: "view", label: "See their expenses" },
        { value: "report", label: "Only get their monthly report" },
    ],
} as const;

function InviteForm({ direction }: { direction: Direction }) {
    const [invite] = useInviteMutation();
    const { register, handleSubmit, setError, reset, formState } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { email: "", access: options[direction][0].value },
    });
    const { errors, isSubmitting } = formState;
    const id = (name: string) => `${direction}-${name}`;

    const onSubmit = handleSubmit(async (values) => {
        const { error } = await invite({ direction, ...values });
        if (error) {
            showServerErrors(
                error,
                ["email"],
                setError,
                getStatus(error) === 429
                    ? "You have sent many emails. Please try again in an hour."
                    : "Could not send the invitation. Please try again."
            );
            return;
        }
        reset();
        toast.success(`Invitation sent to ${values.email}`);
    });

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            aria-label={
                direction === "share" ? "Share my expenses" : "Ask for access"
            }
            className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]"
        >
            <TextField
                id={id("email")}
                label="Email"
                type="email"
                autoComplete="off"
                error={errors.email}
                {...register("email")}
            />
            <Field>
                <FieldLabel htmlFor={id("access")}>Access</FieldLabel>
                <NativeSelect id={id("access")} {...register("access")}>
                    {options[direction].map(({ value, label }) => (
                        <NativeSelectOption key={value} value={value}>
                            {label}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>
            </Field>
            <SubmitButton pending={isSubmitting} className="sm:mt-7">
                Invite
            </SubmitButton>
            <FieldError className="sm:col-span-3">
                {errors.root?.message}
            </FieldError>
        </form>
    );
}

export default InviteForm;
