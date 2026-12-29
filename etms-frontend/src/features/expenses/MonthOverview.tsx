import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import CategoryBreakdown from "./CategoryBreakdown";
import { formatAmount } from "./format";
import type { Summary } from "./expensesApi";
import { sum, UNCATEGORISED } from "./summary";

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

interface MonthOverviewProps {
    summary: Summary;
    period: string; // Such as "this month" or "in November"
}

function MonthOverview({ summary, period }: MonthOverviewProps) {
    const total = sum(summary.categories);
    const categories = summary.categories.map(({ category, amount }) => ({
        category: category ?? UNCATEGORISED,
        amount: Number(amount),
    }));

    return (
        <section aria-label="Overview" className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
                <Stat label={`Spent ${period}`} value={formatAmount(total)} />
                <Stat label={`Expenses ${period}`} value={String(summary.count)} />
                <Stat
                    label="Top category"
                    value={categories[0]?.category ?? "None"}
                />
            </div>
            {total > 0 && (
                <CategoryBreakdown total={total} categories={categories} />
            )}
        </section>
    );
}

export default MonthOverview;
