import axios from "axios";

// Returns the API's own message, or its field errors such as
// { password: ["This password is too short."] }, or the fallback.
export function getErrorMessage(error: unknown, fallback: string): string {
    const data = axios.isAxiosError(error) ? error.response?.data : null;
    if (!data || typeof data !== "object") return fallback;
    if (typeof data.message === "string") return data.message;

    const messages = Object.values(data)
        .flat()
        .filter((value) => typeof value === "string");
    const isFieldErrors = Object.values(data).every(Array.isArray);
    return isFieldErrors && messages.length > 0
        ? messages.join(" ")
        : fallback;
}
