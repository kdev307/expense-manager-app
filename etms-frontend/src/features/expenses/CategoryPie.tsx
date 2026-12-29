import { Pie, PieChart, Sector } from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import type { Slice } from "./CategoryBreakdown";
import { formatShare, formatWholeAmount } from "./format";

interface CategoryPieProps {
    slices: Slice[];
    total: number;
    active: number | null;
    onActiveChange: (index: number | null) => void;
}

// A ring, with the total or the highlighted slice described in the middle
function CategoryPie({
    slices,
    total,
    active,
    onActiveChange,
}: CategoryPieProps) {
    const activeSlice = active === null ? undefined : slices[active];
    const hasGaps = slices.length > 1;

    return (
        <div
            role="img"
            aria-label="Pie chart of spending by category. The list has the same figures."
            className="relative mx-auto aspect-square w-full max-w-60"
        >
            <ChartContainer config={{}} className="aspect-square w-full">
                <PieChart accessibilityLayer={false}>
                    <Pie
                        data={slices}
                        dataKey="amount"
                        nameKey="name"
                        innerRadius="68%"
                        outerRadius="94%"
                        paddingAngle={hasGaps ? 2 : 0}
                        // Clockwise from the top, in the same order as the list
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                        isAnimationActive={false}
                        onMouseEnter={(_, index) => onActiveChange(index)}
                        onMouseLeave={() => onActiveChange(null)}
                        shape={({ index, outerRadius, ...sector }) => (
                            <Sector
                                {...sector}
                                outerRadius={
                                    Number(outerRadius) +
                                    (active === index ? 5 : 0)
                                }
                                cornerRadius={hasGaps ? 5 : 0}
                                fill={slices[index]?.color}
                                className="transition-opacity"
                                opacity={
                                    active === null || active === index
                                        ? 1
                                        : 0.3
                                }
                            />
                        )}
                    />
                </PieChart>
            </ChartContainer>
            <div className="pointer-events-none absolute inset-0 m-auto flex size-[60%] flex-col items-center justify-center text-center">
                <span className="line-clamp-2 text-xs text-muted-foreground">
                    {activeSlice?.name ?? "Total spent"}
                </span>
                <span className="text-xl font-semibold tracking-tight tabular-nums">
                    {formatWholeAmount(activeSlice?.amount ?? total)}
                </span>
                {activeSlice && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {formatShare(activeSlice.amount / total)}
                    </span>
                )}
            </div>
        </div>
    );
}

export default CategoryPie;
