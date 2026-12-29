import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatAmount } from "./format";
import type { MonthSummary } from "./summary";

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <Card role="group" aria-label={label}>
            <CardHeader>
                <CardDescription>{label}</CardDescription>
                <CardTitle className="text-2xl font-semibold">
                    {value}
                </CardTitle>
            </CardHeader>
        </Card>
    );
}

function MonthOverview({ summary }: { summary: MonthSummary }) {
    const { total, count, categories } = summary;
    const highest = categories[0]?.amount ?? 0;

    return (
        <section aria-label="This month" className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
                <Stat label="Spent this month" value={formatAmount(total)} />
                <Stat label="Expenses this month" value={String(count)} />
                <Stat
                    label="Top category"
                    value={categories[0]?.category ?? "None yet"}
                />
            </div>
            {categories.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Spending by category</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="grid gap-3">
                            {categories.map(({ category, amount }) => (
                                <li key={category} className="grid gap-1.5">
                                    <div className="flex justify-between gap-4 text-sm">
                                        <span>{category}</span>
                                        <span className="tabular-nums">
                                            {formatAmount(amount)}
                                        </span>
                                    </div>
                                    <div className="h-2 rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-primary"
                                            style={{
                                                width: `${(amount / highest) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            )}
        </section>
    );
}

export default MonthOverview;
