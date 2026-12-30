import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { showServerErrors } from "@/lib/errors";
import AuthCard from "./AuthCard";
import GoogleSignIn from "./GoogleSignIn";
import { useSignUpMutation } from "./authApi";
import { stopAutoLogin } from "./devLogin";

// Field names match the API, so its errors appear next to the right field.
// The API also checks how strong the password is.
const schema = z
    .object({
        first_name: z.string().trim().min(1, "Enter your first name."),
        last_name: z.string().trim().min(1, "Enter your last name."),
        email: z.email("Enter a valid email address."),
        password: z.string().min(1, "Choose a password."),
        confirm: z.string(),
    })
    .refine((values) => values.password === values.confirm, {
        path: ["confirm"],
        message: "Passwords do not match.",
    });

function SignUpPage() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const [signUp] = useSignUpMutation();
    const { register, handleSubmit, setError, formState } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            first_name: "",
            last_name: "",
            email: "",
            password: "",
            confirm: "",
        },
    });
    const { errors, isSubmitting } = formState;

    useEffect(stopAutoLogin, []);

    const onSubmit = handleSubmit(
        async ({ first_name, last_name, email, password }) => {
            const { error } = await signUp({
                first_name,
                last_name,
                email,
                password,
            });
            if (error) {
                showServerErrors(
                    error,
                    ["first_name", "last_name", "email", "password"],
                    setError,
                    "Could not create your account. Please try again."
                );
                return;
            }
            toast.success("Account created. You can log in now.");
            navigate("/login", { state });
        }
    );

    return (
        <AuthCard
            title="Create your account"
            description="Start tracking where your money goes."
            footer={{
                text: "Already have an account?",
                link: "Log in",
                to: "/login",
            }}
        >
            <form onSubmit={onSubmit} noValidate>
                <FieldGroup>
                    <div className="grid grid-cols-2 items-start gap-3">
                        <TextField
                            id="first_name"
                            label="First name"
                            autoComplete="given-name"
                            error={errors.first_name}
                            {...register("first_name")}
                        />
                        <TextField
                            id="last_name"
                            label="Last name"
                            autoComplete="family-name"
                            error={errors.last_name}
                            {...register("last_name")}
                        />
                    </div>
                    <TextField
                        id="email"
                        label="Email"
                        type="email"
                        autoComplete="email"
                        error={errors.email}
                        {...register("email")}
                    />
                    <TextField
                        id="password"
                        label="Password"
                        type="password"
                        autoComplete="new-password"
                        error={errors.password}
                        {...register("password")}
                    />
                    <TextField
                        id="confirm"
                        label="Confirm password"
                        type="password"
                        autoComplete="new-password"
                        error={errors.confirm}
                        {...register("confirm")}
                    />
                    <FieldError>{errors.root?.message}</FieldError>
                    <SubmitButton pending={isSubmitting}>
                        Create account
                    </SubmitButton>
                </FieldGroup>
            </form>
            <GoogleSignIn />
        </AuthCard>
    );
}

export default SignUpPage;
