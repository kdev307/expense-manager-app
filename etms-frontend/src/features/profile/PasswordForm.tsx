import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { showServerErrors } from "@/lib/errors";
import { useChangePasswordMutation } from "./profileApi";

// The API checks the current password and how strong the new one is
const schema = z
    .object({
        current_password: z.string(),
        new_password: z.string().min(1, "Choose a new password."),
        confirm: z.string(),
    })
    .refine((values) => values.new_password === values.confirm, {
        path: ["confirm"],
        message: "Passwords do not match.",
    });

function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
    const [changePassword] = useChangePasswordMutation();
    const { register, handleSubmit, setError, reset, formState } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { current_password: "", new_password: "", confirm: "" },
    });
    const { errors, isSubmitting } = formState;

    const onSubmit = handleSubmit(
        async ({ current_password, new_password }) => {
            const { error } = await changePassword({
                current_password,
                new_password,
            });
            if (error) {
                showServerErrors(
                    error,
                    ["current_password", "new_password"],
                    setError,
                    "Could not save your password. Please try again."
                );
                return;
            }
            reset();
            toast.success("Password saved.");
        }
    );

    return (
        <form onSubmit={onSubmit} noValidate aria-label="Password">
            <FieldGroup>
                {hasPassword && (
                    <TextField
                        id="current_password"
                        label="Current password"
                        type="password"
                        autoComplete="current-password"
                        error={errors.current_password}
                        {...register("current_password")}
                    />
                )}
                <TextField
                    id="new_password"
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    error={errors.new_password}
                    {...register("new_password")}
                />
                <TextField
                    id="confirm"
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    error={errors.confirm}
                    {...register("confirm")}
                />
                <FieldError>{errors.root?.message}</FieldError>
                <SubmitButton
                    pending={isSubmitting}
                    className="sm:self-start"
                >
                    {hasPassword ? "Change password" : "Set password"}
                </SubmitButton>
            </FieldGroup>
        </form>
    );
}

export default PasswordForm;
