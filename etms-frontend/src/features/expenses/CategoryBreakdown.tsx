import { lazy, Suspense, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatAmount, formatShare } from "./format";

// Loaded separately, because the chart library is large
const CategoryPie = lazy(() => import("./CategoryPie"));

// More shades of gray than this are hard to tell apart
const MAX_SLICES = 8;

export interface CategoryTotal {
    category: string;
    amount: number;
}

export interface Slice {
    name: string;
    amount: number;
    color: string;
}

// The largest categories get a slice each, and the rest share the last one
function toSlices(categories: CategoryTotal[]): Slice[] {
    const separate =
        categories.length > MAX_SLICES ? MAX_SLICES - 1 : categories.length;
    const rest = categories.slice(separate);
    return [
        ...categories
            .slice(0, separate)
            .map(({ category, amount }) => ({ name: category, amount })),
        ...(rest.length > 0
            ? [
                  {
                      name: rest.map(({ category }) => category).join(", "),
                      amount: rest.reduce((sum, { amount }) => sum + amount, 0),
                  },
              ]
            : []),
    ].map((slice, index) => ({
        ...slice,
        color: `var(--chart-slice-${index + 1})`,
    }));
}

interface CategoryBreakdownProps {
    total: number;
    categories: CategoryTotal[]; // Highest first
}

function CategoryBreakdown({ total, categories }: CategoryBreakdownProps) {
    const [active, setActive] = useState<number | null>(null);
    const slices = toSlices(categories);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Spending by category</CardTitle>
                <CardDescription>
                    {categories[0].category} makes up{" "}
                    {formatShare(categories[0].amount / total)} of the month
                </CardDescription>
            </CardHeader>
            <CardContent className="grid items-center gap-6 sm:grid-cols-[16rem_1fr] sm:gap-10">
                <Suspense
                    fallback={
                        <Skeleton className="mx-auto size-60 rounded-full" />
                    }
                >
                    <CategoryPie
                        slices={slices}
                        total={total}
                        active={active}
                        onActiveChange={setActive}
                    />
                </Suspense>
                <ul aria-label="Categories">
                    {categories.map(({ category, amount }, index) => {
                        const slice = Math.min(index, slices.length - 1);
                        return (
                            <li
                                key={category}
                                onMouseEnter={() => setActive(slice)}
                                onMouseLeave={() => setActive(null)}
                                className={cn(
                                    "flex items-center gap-3 rounded-md px-2 py-2 text-sm",
                                    active === slice && "bg-muted"
                                )}
                            >
                                <span
                                    aria-hidden
                                    className="size-3 shrink-0 rounded-[3px]"
                                    style={{
                                        backgroundColor: slices[slice].color,
                                    }}
                                />
                                <span className="min-w-0 flex-1 truncate">
                                    {category}
                                </span>
                                <span className="text-muted-foreground tabular-nums">
                                    {formatShare(amount / total)}
                                </span>
                                <span className="min-w-24 text-right font-medium tabular-nums">
                                    {formatAmount(amount)}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </CardContent>
        </Card>
    );
}

export default CategoryBreakdown;
