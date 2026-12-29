import type { ReactNode } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Line,
    LineChart,
    XAxis,
    YAxis,
} from "recharts";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    ChartContainer,
    ChartTooltip,
    type ChartConfig,
} from "@/components/ui/chart";
import type { Expense } from "./expensesApi";
import {
    formatAmount,
    formatWholeAmount,
    monthAndYear,
    monthName,
} from "./format";
import { monthlyTotals, runningTotals } from "./summary";

const STRONG = "var(--chart-strong)";
const SOFT = "var(--chart-soft)";
const DASHES = "5 4";

const axis = {
    tickLine: false,
    axisLine: false,
    tickMargin: 8,
    tick: { fill: "var(--muted-foreground)" },
} as const;

// An amount axis with round steps, such as 0, 10,000, 20,000
function amountAxis(highest: number) {
    const rough = Math.max(highest, 1) / 4;
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const step =
        magnitude * [1, 2, 5, 10].find((size) => size * magnitude >= rough)!;
    const count = Math.ceil(highest / step);
    const ticks = Array.from({ length: count + 1 }, (_, i) => i * step);
    return {
        ...axis,
        ticks,
        domain: [0, count * step],
        width: 68,
        tickFormatter: formatWholeAmount,
    };
}

interface ChartProps {
    expenses: Expense[];
    until: Date; // Today, or the last day of an earlier month
    isCurrent: boolean;
}

function SpendingCharts(props: ChartProps) {
    return (
        <section aria-label="Trends" className="grid gap-4 lg:grid-cols-2">
            <RunningTotalChart {...props} />
            <MonthlyChart {...props} />
        </section>
    );
}

function RunningTotalChart({ expenses, until, isCurrent }: ChartProps) {
    const data = runningTotals(expenses, until);
    const current = data[until.getDate() - 1].current ?? 0;
    // A finished month is compared with the whole month before, which can be
    // longer, and the current one with the same number of days
    const compared = isCurrent ? data.slice(0, until.getDate()) : data;
    const previous = Math.max(...compared.map((row) => row.previous ?? 0));
    const thisMonth = monthName(until);
    const lastMonth = monthName(
        new Date(until.getFullYear(), until.getMonth() - 1, 1)
    );
    const highest = Math.max(
        ...data.map((row) => Math.max(row.current ?? 0, row.previous ?? 0))
    );
    const hasLastMonth = data.some(({ previous }) => previous);
    const difference = current - previous;

    const comparison = `${isCurrent ? "by this day " : ""}in ${lastMonth}`;

    const series = [
        { key: "current", name: thisMonth, color: STRONG, dashes: undefined },
        ...(hasLastMonth
            ? [
                  {
                      key: "previous",
                      name: lastMonth,
                      color: SOFT,
                      dashes: DASHES,
                  },
              ]
            : []),
    ];
    const config: ChartConfig = Object.fromEntries(
        series.map(({ key, name }) => [key, { label: name }])
    );

    return (
        <ChartCard
            title={isCurrent ? "Spending so far" : "Spending by day"}
            description={
                hasLastMonth
                    ? difference === 0
                        ? `The same as ${comparison}`
                        : `${formatWholeAmount(Math.abs(difference))} ${difference > 0 ? "more" : "less"} than ${comparison}`
                    : `Running total for ${thisMonth}`
            }
            table={{
                headers: ["Day", ...series.map(({ name }) => name)],
                rows: data.map((row) => [
                    String(row.day),
                    amountOrDash(row.current),
                    ...(hasLastMonth ? [amountOrDash(row.previous)] : []),
                ]),
            }}
        >
            {hasLastMonth && (
                <ul className="mb-3 flex gap-4 text-xs text-muted-foreground">
                    {series.map(({ key, ...line }) => (
                        <li key={key} className="flex items-center gap-2">
                            <LineKey {...line} />
                            {line.name}
                        </li>
                    ))}
                </ul>
            )}
            <ChartContainer config={config} className="aspect-auto h-56 w-full">
                <LineChart data={data} margin={{ top: 8, right: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="day" {...axis} minTickGap={24} />
                    <YAxis {...amountAxis(highest)} />
                    <ChartTooltip
                        content={({ active, payload, label }) =>
                            active && (
                                <Tooltip title={`Day ${label}`}>
                                    {series.map(({ key, ...line }) => {
                                        const value = payload.find(
                                            (item) => item.dataKey === key
                                        )?.value;
                                        return value == null ? null : (
                                            <TooltipRow
                                                key={key}
                                                name={line.name}
                                                value={Number(value)}
                                            >
                                                <LineKey {...line} />
                                            </TooltipRow>
                                        );
                                    })}
                                </Tooltip>
                            )
                        }
                    />
                    {/* Drawn in reverse, so this month is on top */}
                    {[...series].reverse().map(({ key, color, dashes }) => (
                        <Line
                            key={key}
                            dataKey={key}
                            type="linear"
                            stroke={color}
                            strokeWidth={2}
                            strokeDasharray={dashes}
                            strokeLinecap="round"
                            dot={false}
                            activeDot={{
                                r: 4,
                                fill: color,
                                stroke: "var(--card)",
                                strokeWidth: 2,
                            }}
                            isAnimationActive={false}
                        />
                    ))}
                </LineChart>
            </ChartContainer>
        </ChartCard>
    );
}

function MonthlyChart({ expenses, until, isCurrent }: ChartProps) {
    const totals = monthlyTotals(expenses, until, 6);
    const data = totals.map(({ month, amount }, index) => ({
        amount,
        label: monthName(month, "short"),
        title: monthAndYear(month),
        fill: index === totals.length - 1 ? STRONG : SOFT,
    }));
    // Compares the month with the ones before it
    const finished = totals.slice(0, -1).filter(({ amount }) => amount > 0);
    const average =
        finished.reduce((sum, { amount }) => sum + amount, 0) /
        finished.length;

    return (
        <ChartCard
            title={
                isCurrent
                    ? "Last 6 months"
                    : `6 months to ${monthAndYear(until)}`
            }
            description={
                finished.length > 0
                    ? `${formatWholeAmount(average)} a month on average before ${monthName(until)}`
                    : "Your monthly totals will build up here"
            }
            table={{
                headers: ["Month", "Spent"],
                rows: data.map((row) => [row.title, formatAmount(row.amount)]),
            }}
        >
            <ChartContainer
                config={{ amount: { label: "Spent" } }}
                className="aspect-auto h-56 w-full"
            >
                <BarChart data={data} margin={{ top: 8, right: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="label" {...axis} />
                    <YAxis
                        {...amountAxis(
                            Math.max(...totals.map(({ amount }) => amount))
                        )}
                    />
                    <ChartTooltip
                        content={({ active, payload }) =>
                            active &&
                            payload[0] && (
                                <Tooltip title={payload[0].payload.title}>
                                    <TooltipRow
                                        name="Spent"
                                        value={Number(payload[0].value)}
                                    />
                                </Tooltip>
                            )
                        }
                    />
                    <Bar
                        dataKey="amount"
                        maxBarSize={24}
                        radius={[4, 4, 0, 0]}
                        isAnimationActive={false}
                    />
                </BarChart>
            </ChartContainer>
        </ChartCard>
    );
}

const amountOrDash = (amount: number | null) =>
    amount === null ? "-" : formatAmount(amount);

interface ChartCardProps {
    title: string;
    description: string;
    table: { headers: string[]; rows: string[][] };
    children: ReactNode;
}

function ChartCard({ title, description, table, children }: ChartCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                {children}
                <details className="mt-3 text-sm">
                    <summary className="w-fit cursor-pointer text-xs text-muted-foreground hover:text-foreground">
                        View as table
                    </summary>
                    <div className="mt-2 max-h-56 overflow-auto">
                        <table aria-label={title} className="w-full">
                            <thead>
                                <tr className="border-b text-left">
                                    {table.headers.map((header) => (
                                        <th
                                            key={header}
                                            className="py-1.5 font-medium not-first:text-right"
                                        >
                                            {header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {table.rows.map((row) => (
                                    <tr key={row[0]} className="border-b">
                                        {row.map((cell, index) => (
                                            <td
                                                key={index}
                                                className="py-1.5 tabular-nums not-first:text-right"
                                            >
                                                {cell}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </details>
            </CardContent>
        </Card>
    );
}

function LineKey({ color, dashes }: { color: string; dashes?: string }) {
    return (
        <svg width="20" height="2" aria-hidden>
            <line
                x2="20"
                y1="1"
                y2="1"
                stroke={color}
                strokeWidth="2"
                strokeDasharray={dashes}
            />
        </svg>
    );
}

function Tooltip({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="grid gap-1 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
            <p className="text-muted-foreground">{title}</p>
            {children}
        </div>
    );
}

interface TooltipRowProps {
    name: string;
    value: number;
    children?: ReactNode;
}

function TooltipRow({ name, value, children }: TooltipRowProps) {
    return (
        <p className="flex items-center gap-2">
            {children}
            <span className="font-medium tabular-nums">
                {formatAmount(value)}
            </span>
            <span className="text-muted-foreground">{name}</span>
        </p>
    );
}

export default SpendingCharts;
