const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
});
const wholeCurrency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
});
const day = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
});

export const formatAmount = (amount: number | string) =>
    currency.format(Number(amount));

// For chart axes and summaries, where paise are noise
export const formatWholeAmount = (amount: number) =>
    wholeCurrency.format(amount);

const percent = new Intl.NumberFormat("en-IN", { style: "percent" });

export const formatShare = (share: number) =>
    share > 0 && share < 0.01 ? "<1%" : percent.format(share);

export const monthName = (date: Date, month: "short" | "long" = "long") =>
    date.toLocaleDateString("en-IN", { month });

export const monthAndYear = (date: Date) =>
    date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

// Dates arrive as YYYY-MM-DD. Adding a time keeps them on the same day in
// every time zone.
export const parseDate = (date: string) => new Date(`${date}T00:00`);

export const formatDate = (date: string) => day.format(parseDate(date));

// The user's own date, as toISOString would give the date in UTC
export const toDateString = (date: Date) =>
    [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
