import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

const getProperty = (value: unknown, name: string): unknown =>
    value && typeof value === "object"
        ? (value as Record<string, unknown>)[name]
        : undefined;

export const getStatus = (error: unknown) => getProperty(error, "status");

// Shows the API's field errors, such as { email: ["Already in use."] }, next
// to the fields with the same names. Anything else is shown for the whole form.
export function showServerErrors<T extends FieldValues>(
    error: unknown,
    fields: Path<T>[],
    setError: UseFormSetError<T>,
    fallback: string
) {
    let shown = false;
    for (const field of fields) {
        const messages = getProperty(getProperty(error, "data"), field);
        if (Array.isArray(messages) && messages.length > 0) {
            setError(field, { message: messages.join(" ") });
            shown = true;
        }
    }
    if (!shown) setError("root", { message: fallback });
}
