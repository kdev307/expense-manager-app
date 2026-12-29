import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { getStatus } from "@/lib/errors";
import AuthCard from "./AuthCard";
import GoogleSignIn from "./GoogleSignIn";
import { useLogInMutation } from "./authApi";
import { devLogin, shouldAutoLogin, stopAutoLogin } from "./devLogin";

const schema = z.object({
    email: z.email("Enter a valid email address."),
    password: z.string().min(1, "Enter your password."),
});

function LoginPage() {
    const [logIn] = useLogInMutation();
    const { register, handleSubmit, setError, formState } = useForm({
        resolver: zodResolver(schema),
        defaultValues: devLogin ?? { email: "", password: "" },
    });
    const { errors, isSubmitting } = formState;

    // Once logged in, the router moves on to the dashboard
    const onSubmit = handleSubmit(async (values) => {
        const { error } = await logIn(values);
        if (!error) return;
        setError("root", {
            message:
                getStatus(error) === 401
                    ? "Wrong email or password."
                    : "Could not log in. Please try again.",
        });
    });

    useEffect(() => {
        if (!devLogin || !shouldAutoLogin()) return;
        stopAutoLogin(); // One attempt, so a failure leaves the form usable
        logIn(devLogin);
    }, [logIn]);

    return (
        <AuthCard
            title="Welcome back"
            description="Log in to see your expenses."
            footer={{
                text: "Don't have an account?",
                link: "Sign up",
                to: "/signup",
            }}
        >
            <form onSubmit={onSubmit} noValidate>
                <FieldGroup>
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
                        autoComplete="current-password"
                        error={errors.password}
                        {...register("password")}
                    />
                    <FieldError>{errors.root?.message}</FieldError>
                    <SubmitButton pending={isSubmitting}>Log in</SubmitButton>
                </FieldGroup>
            </form>
            <GoogleSignIn />
        </AuthCard>
    );
}

export default LoginPage;
