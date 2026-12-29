// Returns the API's field errors, such as
// { password: ["This password is too short."] }, as one message, or the
// fallback when the error has none.
export function getErrorMessage(error: unknown, fallback: string): string {
    const data =
        error && typeof error === "object" && "data" in error
            ? error.data
            : null;
    if (!data || typeof data !== "object") return fallback;

    const values = Object.values(data);
    const messages = values
        .flat()
        .filter((value) => typeof value === "string");
    return values.every(Array.isArray) && messages.length > 0
        ? messages.join(" ")
        : fallback;
}
