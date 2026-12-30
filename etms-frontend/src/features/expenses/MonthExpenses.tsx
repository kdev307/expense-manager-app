import { ReceiptText } from "lucide-react";
import { Link } from "react-router";
import { useAppSelector } from "@/app/hooks";
import EmptyState from "@/components/EmptyState";
import LoadError from "@/components/LoadError";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { selectActiveAccount } from "../sharing/activeAccountSlice";
import ExpenseList from "./ExpenseList";
import { useGetExpensesQuery } from "./expensesApi";
import { monthAndYear, toDateString } from "./format";
import { endOfMonth } from "./summary";
import type { ExpenseDialogsState } from "./useExpenseDialogs";

interface MonthExpensesProps {
    month: Date;
    hasAnyExpenses: boolean;
    dialogs: ExpenseDialogsState;
}

// The newest expenses of a month, with a link to all of them
function MonthExpenses({ month, hasAnyExpenses, dialogs }: MonthExpensesProps) {
    const account = useAppSelector(selectActiveAccount);
    const from = toDateString(month);
    const to = toDateString(endOfMonth(month));
    const { currentData, isError, isFetching, refetch } = useGetExpensesQuery({
        date_from: from,
        date_to: to,
        page_size: 5,
        account: account?.id,
    });

    if (isError && !currentData) {
        return (
            <LoadError
                title="Could not load the expenses of this month"
                isRetrying={isFetching}
                onRetry={refetch}
            />
        );
    }
    if (!currentData) return <Skeleton className="h-80" />;

    const { count, results } = currentData;
    return (
        <Card className="gap-0 pb-0">
            <CardHeader className="border-b">
                <CardTitle>Expenses in {monthAndYear(month)}</CardTitle>
            </CardHeader>
            {count > 0 ? (
                <ExpenseList
                    expenses={results}
                    canEdit={account?.canEdit ?? true}
                    onEdit={dialogs.openForm}
                    onDelete={dialogs.setDeleting}
                />
            ) : (
                <EmptyState
                    Icon={ReceiptText}
                    title={
                        hasAnyExpenses
                            ? `No expenses in ${monthAndYear(month)}`
                            : "No expenses yet"
                    }
                    description={
                        hasAnyExpenses
                            ? "Choose another month to see its expenses."
                            : "Add your first expense to see where your money goes."
                    }
                />
            )}
            {count > results.length && (
                <div className="border-t p-3 text-center">
                    <Link
                        to={`/expenses?from=${from}&to=${to}`}
                        className={buttonVariants({ variant: "ghost" })}
                    >
                        View all {count}
                    </Link>
                </div>
            )}
        </Card>
    );
}

export default MonthExpenses;
