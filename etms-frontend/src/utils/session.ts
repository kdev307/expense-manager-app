import type { UserInfo } from "../types";

function isExpired(token: string): boolean {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).exp * 1000 <= Date.now();
}

// Restores the login after a page refresh. Returns null when there is no saved
// login, or when it is damaged or expired, so the user is asked to log in.
export function loadUserInfo(): UserInfo | null {
    try {
        const saved = localStorage.getItem("userInfo");
        if (!saved) return null;
        const userInfo: UserInfo = JSON.parse(saved);
        return userInfo.user && !isExpired(userInfo.access) ? userInfo : null;
    } catch {
        return null;
    }
}
