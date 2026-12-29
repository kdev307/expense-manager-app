import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import {
    FieldDescription,
    FieldError,
    FieldGroup,
} from "@/components/ui/field";
import { showServerErrors } from "@/lib/errors";
import { useUpdateProfileMutation, type Profile } from "./profileApi";

const schema = z.object({
    first_name: z.string().trim().min(1, "Enter your first name."),
    last_name: z.string().trim().min(1, "Enter your last name."),
    email: z.email("Enter a valid email address."),
    current_password: z.string(),
});

const toValues = ({ first_name, last_name, email }: Profile) => ({
    first_name,
    last_name,
    email,
    current_password: "",
});

function DetailsForm({ profile }: { profile: Profile }) {
    const [updateProfile] = useUpdateProfileMutation();
    const { register, handleSubmit, setError, reset, control, formState } =
        useForm({
            resolver: zodResolver(schema),
            defaultValues: toValues(profile),
        });
    const { errors, isSubmitting, isDirty } = formState;
    const email = useWatch({ control, name: "email" });
    const emailChanged = email !== profile.email;

    const onSubmit = handleSubmit(async ({ current_password, ...details }) => {
        const { data, error } = await updateProfile(
            emailChanged ? { ...details, current_password } : details
        );
        if (error) {
            showServerErrors(
                error,
                ["first_name", "last_name", "email", "current_password"],
                setError,
                "Could not save your details. Please try again."
            );
            return;
        }
        reset(toValues(data));
        toast.success("Profile saved.");
    });

    return (
        <form onSubmit={onSubmit} noValidate aria-label="Personal details">
            <FieldGroup>
                <div className="grid items-start gap-5 sm:grid-cols-2 sm:gap-3">
                    <TextField
                        id="first_name"
                        label="First name"
                        autoComplete="given-name"
                        maxLength={150}
                        error={errors.first_name}
                        {...register("first_name")}
                    />
                    <TextField
                        id="last_name"
                        label="Last name"
                        autoComplete="family-name"
                        maxLength={150}
                        error={errors.last_name}
                        {...register("last_name")}
                    />
                </div>
                <TextField
                    id="email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    readOnly={!profile.has_password}
                    error={errors.email}
                    {...register("email")}
                />
                {!profile.has_password && (
                    <FieldDescription>
                        Set a password below before changing your email.
                    </FieldDescription>
                )}
                {emailChanged && (
                    <TextField
                        id="email_password"
                        label="Current password, to change your email"
                        type="password"
                        autoComplete="current-password"
                        error={errors.current_password}
                        {...register("current_password")}
                    />
                )}
                <FieldError>{errors.root?.message}</FieldError>
                <SubmitButton
                    pending={isSubmitting}
                    disabled={!isDirty || isSubmitting}
                    className="sm:self-start"
                >
                    Save changes
                </SubmitButton>
            </FieldGroup>
        </form>
    );
}

export default DetailsForm;
