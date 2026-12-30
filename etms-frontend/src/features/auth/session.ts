export interface User {
    id: number;
    username: string;
    email: string;
    name: string;
    role: "admin" | "normal" | "premium";
}

// Admins can use everything
export const hasPremium = ({ role }: User) => role !== "normal";

export interface Session {
    access: string;
    refresh: string;
    user: User;
}

const STORAGE_KEY = "session";

function isExpired(token: string): boolean {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).exp * 1000 <= Date.now();
}

// Returns the saved session, or null when there is none or it can no longer be
// refreshed. An expired access token is fine: the API layer gets a new one.
export function loadSession(): Session | null {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return null;
        const session: Session = JSON.parse(saved);
        return session.user && !isExpired(session.refresh) ? session : null;
    } catch {
        return null;
    }
}

export function saveSession(session: Session | null) {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
}
