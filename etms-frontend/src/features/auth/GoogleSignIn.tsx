import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    FieldError,
    FieldGroup,
    FieldSeparator,
} from "@/components/ui/field";
import { getStatus } from "@/lib/errors";
import { useGetGoogleConfigQuery, useLogInWithGoogleMutation } from "./authApi";
import { loadGoogleIdentity } from "./googleIdentity";

// Shown only when the backend has a Google client ID
function GoogleSignIn() {
    const { data } = useGetGoogleConfigQuery();
    return data?.client_id ? <GoogleButton clientId={data.client_id} /> : null;
}

function GoogleButton({ clientId }: { clientId: string }) {
    const container = useRef<HTMLDivElement>(null);
    const { resolvedTheme } = useTheme();
    const [logIn, { isLoading }] = useLogInWithGoogleMutation();
    const [error, setError] = useState<string>();
    // Set when the email already has an account that uses a password
    const [credentialToConnect, setCredentialToConnect] = useState<string>();

    useEffect(() => {
        let active = true;

        const handleCredential = async (credential: string) => {
            setError(undefined);
            const { error } = await logIn({ credential });
            if (!error) return;
            if (getStatus(error) === 409) setCredentialToConnect(credential);
            else setError("Could not continue with Google. Please try again.");
        };

        loadGoogleIdentity().then(
            (google) => {
                if (!active || !container.current) return;
                google.initialize({
                    client_id: clientId,
                    callback: ({ credential }) => handleCredential(credential),
                });
                container.current.replaceChildren();
                google.renderButton(container.current, {
                    theme:
                        resolvedTheme === "dark" ? "filled_black" : "outline",
                    text: "continue_with",
                    width: Math.min(container.current.offsetWidth, 400),
                });
            },
            () => active && setError("Google sign-in could not be loaded.")
        );
        return () => {
            active = false;
        };
    }, [clientId, logIn, resolvedTheme]);

    const handleConnect = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        const password = new FormData(event.currentTarget).get("password");
        setError(undefined);
        const { error } = await logIn({
            credential: credentialToConnect!,
            password: String(password),
        });
        if (!error) return;
        setError(
            getStatus(error) === 400
                ? "Wrong password."
                : "Could not connect Google. Please try again."
        );
    };

    const closeDialog = () => {
        setCredentialToConnect(undefined);
        setError(undefined);
    };

    return (
        <div className="mt-5 grid gap-5">
            <FieldSeparator className="[&>[data-slot=field-separator-content]]:bg-card">
                or
            </FieldSeparator>
            {/* A fixed height stops the page moving when the button appears */}
            <div ref={container} className="min-h-10 scheme-light" />
            {!credentialToConnect && <FieldError>{error}</FieldError>}

            <Dialog
                open={!!credentialToConnect}
                onOpenChange={(open) => !open && closeDialog()}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Connect your Google account</DialogTitle>
                        <DialogDescription>
                            You already have an account with this email. Enter
                            its password once to use Google from now on.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleConnect}>
                        <FieldGroup>
                            <TextField
                                id="google-password"
                                name="password"
                                label="Account password"
                                type="password"
                                autoComplete="current-password"
                                required
                                error={error ? { message: error } : undefined}
                            />
                            <SubmitButton pending={isLoading}>
                                Connect and log in
                            </SubmitButton>
                        </FieldGroup>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default GoogleSignIn;
