// The parts of Google Identity Services this app uses. Reference:
// https://developers.google.com/identity/gsi/web/reference/js-reference
interface GoogleIdentity {
    initialize(options: {
        client_id: string;
        callback: (response: { credential: string }) => void;
    }): void;
    renderButton(
        parent: HTMLElement,
        options: {
            theme: "outline" | "filled_black";
            text: "continue_with";
            width: number;
        }
    ): void;
}

declare global {
    interface Window {
        google?: { accounts: { id: GoogleIdentity } };
    }
}

let loading: Promise<GoogleIdentity> | null = null;

export function loadGoogleIdentity(): Promise<GoogleIdentity> {
    loading ??= new Promise<GoogleIdentity>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.onload = () =>
            window.google
                ? resolve(window.google.accounts.id)
                : reject(new Error("Google sign-in did not load"));
        script.onerror = () => reject(new Error("Google sign-in did not load"));
        document.head.append(script);
    }).catch((error) => {
        loading = null; // Try again next time
        throw error;
    });
    return loading;
}
