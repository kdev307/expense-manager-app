const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
});
const day = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
});

export const formatAmount = (amount: number | string) =>
    currency.format(Number(amount));

// Dates arrive as YYYY-MM-DD. Adding a time keeps them on the same day in
// every time zone.
export const formatDate = (date: string) =>
    day.format(new Date(`${date}T00:00`));
