import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import CategoryBreakdown from "./CategoryBreakdown";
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

interface MonthOverviewProps {
    summary: MonthSummary;
    period: string; // Such as "this month" or "in November"
}

function MonthOverview({ summary, period }: MonthOverviewProps) {
    const { total, count, categories } = summary;

    return (
        <section aria-label="Overview" className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
                <Stat label={`Spent ${period}`} value={formatAmount(total)} />
                <Stat label={`Expenses ${period}`} value={String(count)} />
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
