import { Plus } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { useAppSelector } from "@/app/hooks";
import LoadError from "@/components/LoadError";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { selectUser } from "../auth/authSlice";
import { selectActiveAccount } from "../sharing/activeAccountSlice";
import ExpenseDialogs from "./ExpenseDialogs";
import { useGetSummaryQuery } from "./expensesApi";
import { monthAndYear, monthName, parseDate } from "./format";
import MonthExpenses from "./MonthExpenses";
import MonthOverview from "./MonthOverview";
import MonthPicker from "./MonthPicker";
import { endOfMonth, startOfMonth, toMonthString } from "./summary";
import { useExpenseDialogs } from "./useExpenseDialogs";

// Loaded separately, because the chart library is large
const SpendingCharts = lazy(() => import("./SpendingCharts"));

function DashboardPage() {
    const user = useAppSelector(selectUser);
    const account = useAppSelector(selectActiveAccount);
    const canEdit = account?.canEdit ?? true;
    const dialogs = useExpenseDialogs();

    // Null follows the current month
    const [chosenMonth, setChosenMonth] = useState<Date | null>(null);
    const today = new Date();
    const thisMonth = startOfMonth(today);
    const month = chosenMonth ?? thisMonth;

    const { data, currentData, isError, isFetching, refetch } =
        useGetSummaryQuery({
            month: toMonthString(month),
            account: account?.id,
        });

    // While another month loads, the last one stays on screen
    const shownMonth = data ? parseDate(`${data.month}-01`) : month;
    const isCurrent = shownMonth.getTime() === thisMonth.getTime();

    const showMonth = (month: Date) =>
        setChosenMonth(month.getTime() === thisMonth.getTime() ? null : month);

    return (
        <div className="grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Dashboard
                    </h1>
                    <p className="text-sm wrap-anywhere text-muted-foreground">
                        {account
                            ? `Spending of ${account.person} in ${monthAndYear(month)}`
                            : `Hello ${user?.name.split(" ")[0]}, here is your spending for ${monthAndYear(month)}.`}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <MonthPicker
                        month={month}
                        earliest={
                            data?.earliest_date
                                ? startOfMonth(parseDate(data.earliest_date))
                                : thisMonth
                        }
                        latest={thisMonth}
                        onChange={showMonth}
                    />
                    {canEdit && (
                        <Button onClick={() => dialogs.openForm(null)}>
                            <Plus />
                            Add expense
                        </Button>
                    )}
                </div>
            </div>

            {isError && !currentData ? (
                <LoadError
                    title="Could not load your expenses"
                    isRetrying={isFetching}
                    onRetry={refetch}
                />
            ) : data ? (
                <div
                    className={cn(
                        "grid gap-6 transition-opacity",
                        !currentData && "opacity-60"
                    )}
                >
                    <MonthOverview
                        key={data.month}
                        summary={data}
                        period={
                            isCurrent
                                ? "this month"
                                : `in ${monthName(shownMonth)}`
                        }
                    />
                    {data.earliest_date && (
                        <Suspense fallback={<Skeleton className="h-80" />}>
                            <SpendingCharts
                                days={data.days}
                                until={
                                    isCurrent ? today : endOfMonth(shownMonth)
                                }
                                isCurrent={isCurrent}
                            />
                        </Suspense>
                    )}
                    <MonthExpenses
                        month={shownMonth}
                        hasAnyExpenses={data.earliest_date !== null}
                        dialogs={dialogs}
                    />
                </div>
            ) : (
                <div className="grid gap-4" role="status" aria-label="Loading">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-64" />
                </div>
            )}

            <ExpenseDialogs
                state={dialogs}
                // The month of the expense may not be the one on screen
                onSaved={(date) => showMonth(startOfMonth(parseDate(date)))}
            />
        </div>
    );
}

export default DashboardPage;
