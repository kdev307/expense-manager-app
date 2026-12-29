import { CircleAlert, Plus, ReceiptText } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { useAppSelector } from "@/app/hooks";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { selectUser } from "../auth/authSlice";
import { useGetCategoriesQuery } from "../categories/categoriesApi";
import DeleteExpenseDialog from "./DeleteExpenseDialog";
import ExpenseForm from "./ExpenseForm";
import ExpenseList from "./ExpenseList";
import { useGetExpensesQuery, type Expense } from "./expensesApi";
import { monthAndYear, monthName } from "./format";
import MonthOverview from "./MonthOverview";
import MonthPicker from "./MonthPicker";
import {
    earliestMonth,
    inMonth,
    lastDayToShow,
    startOfMonth,
    summariseMonth,
} from "./summary";

// Loaded separately, because the chart library is large
const SpendingCharts = lazy(() => import("./SpendingCharts"));

function DashboardPage() {
    const user = useAppSelector(selectUser);
    const expenses = useGetExpensesQuery();
    const categories = useGetCategoriesQuery();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editing, setEditing] = useState<Expense | null>(null);
    const [deleting, setDeleting] = useState<Expense | null>(null);

    // Null follows the current month
    const [chosenMonth, setChosenMonth] = useState<Date | null>(null);

    const today = new Date();
    const thisMonth = startOfMonth(today);
    const month = chosenMonth ?? thisMonth;
    const isCurrent = month.getTime() === thisMonth.getTime();
    const until = lastDayToShow(month, today);

    const openForm = (expense: Expense | null) => {
        setEditing(expense);
        setIsFormOpen(true);
    };
    const newestFirst = inMonth(expenses.data ?? [], month).sort(
        (a, b) => b.date.localeCompare(a.date) || b.id - a.id
    );

    return (
        <div className="grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Hello {user?.name.split(" ")[0]}, here is your spending
                        for{" "}
                        {monthAndYear(month)}.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <MonthPicker
                        month={month}
                        earliest={
                            earliestMonth(expenses.data ?? []) ?? thisMonth
                        }
                        latest={thisMonth}
                        onChange={(month) =>
                            setChosenMonth(
                                month.getTime() === thisMonth.getTime()
                                    ? null
                                    : month
                            )
                        }
                    />
                    <Button onClick={() => openForm(null)}>
                        <Plus />
                        Add expense
                    </Button>
                </div>
            </div>

            {expenses.data ? (
                <>
                    <MonthOverview
                        key={`overview-${month.getTime()}`}
                        summary={summariseMonth(expenses.data, until)}
                        period={
                            isCurrent ? "this month" : `in ${monthName(month)}`
                        }
                    />
                    {expenses.data.length > 0 && (
                        <Suspense fallback={<Skeleton className="h-80" />}>
                            <SpendingCharts
                                expenses={expenses.data}
                                until={until}
                                isCurrent={isCurrent}
                            />
                        </Suspense>
                    )}
                    <Card className="gap-0 pb-0">
                        <CardHeader className="border-b">
                            <CardTitle>
                                Expenses in {monthAndYear(month)}
                            </CardTitle>
                        </CardHeader>
                        {newestFirst.length > 0 ? (
                            <ExpenseList
                                key={month.getTime()}
                                expenses={newestFirst}
                                onEdit={openForm}
                                onDelete={setDeleting}
                            />
                        ) : (
                            <EmptyState
                                Icon={ReceiptText}
                                title={
                                    expenses.data.length > 0
                                        ? `No expenses in ${monthAndYear(month)}`
                                        : "No expenses yet"
                                }
                                description={
                                    expenses.data.length > 0
                                        ? "Choose another month to see its expenses."
                                        : "Add your first expense to see where your money goes."
                                }
                            />
                        )}
                    </Card>
                </>
            ) : expenses.isError ? (
                <Card>
                    <EmptyState
                        Icon={CircleAlert}
                        title="Could not load your expenses"
                        description="Check your connection and try again."
                    >
                        <Button
                            variant="outline"
                            disabled={expenses.isFetching}
                            onClick={() => expenses.refetch()}
                        >
                            Try again
                        </Button>
                    </EmptyState>
                </Card>
            ) : (
                <div className="grid gap-4" role="status" aria-label="Loading">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-64" />
                </div>
            )}

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? "Edit expense" : "Add expense"}
                        </DialogTitle>
                    </DialogHeader>
                    {categories.data ? (
                        <ExpenseForm
                            expense={editing}
                            categories={categories.data}
                            onSaved={() => {
                                setIsFormOpen(false);
                                // New expenses are dated today, so show them
                                if (!editing) setChosenMonth(null);
                            }}
                        />
                    ) : categories.isError ? (
                        <div className="grid gap-3">
                            <p>Could not load the categories.</p>
                            <Button
                                variant="outline"
                                disabled={categories.isFetching}
                                onClick={() => categories.refetch()}
                            >
                                Try again
                            </Button>
                        </div>
                    ) : (
                        <Spinner className="mx-auto my-8" />
                    )}
                </DialogContent>
            </Dialog>
            {deleting && (
                <DeleteExpenseDialog
                    expense={deleting}
                    onClose={() => setDeleting(null)}
                />
            )}
        </div>
    );
}

export default DashboardPage;
