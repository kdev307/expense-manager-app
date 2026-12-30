import { ChevronLeft, ChevronRight, Plus, SearchX } from "lucide-react";
import { useSearchParams } from "react-router";
import { useAppSelector } from "@/app/hooks";
import EmptyState from "@/components/EmptyState";
import LoadError from "@/components/LoadError";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { selectActiveAccount } from "../sharing/activeAccountSlice";
import ExpenseDialogs from "./ExpenseDialogs";
import ExpenseFilters, { type Filters } from "./ExpenseFilters";
import ExpenseList from "./ExpenseList";
import ExportButton from "./ExportButton";
import { useGetExpensesQuery } from "./expensesApi";
import { formatAmount } from "./format";
import { useExpenseDialogs } from "./useExpenseDialogs";

function ExpensesPage() {
    const account = useAppSelector(selectActiveAccount);
    const canEdit = account?.canEdit ?? true;
    const dialogs = useExpenseDialogs();
    // Kept in the address, so a view survives a reload and can be bookmarked
    const [params, setParams] = useSearchParams();
    const get = (name: string) => params.get(name) ?? "";
    const filters: Filters = {
        search: get("search"),
        category: get("category"),
        from: get("from"),
        to: get("to"),
        sort: get("sort"),
    };
    const { sort, ...narrowing } = filters;
    const isFiltered = Object.values(narrowing).some(Boolean);

    const query = {
        search: filters.search,
        category: filters.category,
        date_from: filters.from,
        date_to: filters.to,
        ordering: sort,
        account: account?.id,
    };
    const { data, currentData, isError, isFetching, refetch } =
        useGetExpensesQuery({ ...query, page: Number(get("page")) || 1 });

    const update = (changes: Record<string, string>) =>
        setParams(
            (current) => {
                const next = new URLSearchParams(current);
                for (const [name, value] of Object.entries(changes)) {
                    if (value) next.set(name, value);
                    else next.delete(name);
                }
                return next;
            },
            { replace: true }
        );
    const goToPage = (page: number) => {
        update({ page: page > 1 ? String(page) : "" });
        window.scrollTo({ top: 0 });
    };

    return (
        <div className="grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Expenses
                    </h1>
                    <p
                        role="status"
                        className="text-sm text-muted-foreground tabular-nums"
                    >
                        {data
                            ? `${data.count} ${data.count === 1 ? "expense" : "expenses"}, ${formatAmount(data.total_amount)} in total`
                            : "Everything you have spent"}
                    </p>
                </div>
                <div className="flex gap-2">
                    <ExportButton query={query} />
                    {canEdit && (
                        <Button onClick={() => dialogs.openForm(null)}>
                            <Plus />
                            Add expense
                        </Button>
                    )}
                </div>
            </div>

            <ExpenseFilters
                filters={filters}
                // Different filters give different pages, so start at the first
                onChange={(changes) => update({ ...changes, page: "" })}
            />

            {isError && !currentData ? (
                <LoadError
                    title="Could not load your expenses"
                    isRetrying={isFetching}
                    onRetry={refetch}
                />
            ) : data ? (
                <Card
                    className={cn(
                        "gap-0 py-0 transition-opacity",
                        !currentData && "opacity-60"
                    )}
                >
                    {data.count > 0 ? (
                        <ExpenseList
                            expenses={data.results}
                            canEdit={canEdit}
                            onEdit={dialogs.openForm}
                            onDelete={dialogs.setDeleting}
                        />
                    ) : (
                        <EmptyState
                            Icon={SearchX}
                            title={
                                isFiltered
                                    ? "No matching expenses"
                                    : "No expenses yet"
                            }
                            description={
                                isFiltered
                                    ? "Try another search or fewer filters."
                                    : "Add your first expense to see it here."
                            }
                        />
                    )}
                    {data.pages > 1 && (
                        <nav
                            aria-label="Pages"
                            className="flex items-center justify-between gap-2 border-t p-3"
                        >
                            <Button
                                variant="outline"
                                disabled={data.page <= 1}
                                onClick={() => goToPage(data.page - 1)}
                            >
                                <ChevronLeft />
                                Previous
                            </Button>
                            <span className="text-sm text-muted-foreground tabular-nums">
                                Page {data.page} of {data.pages}
                            </span>
                            <Button
                                variant="outline"
                                disabled={data.page >= data.pages}
                                onClick={() => goToPage(data.page + 1)}
                            >
                                Next
                                <ChevronRight />
                            </Button>
                        </nav>
                    )}
                </Card>
            ) : (
                <Skeleton className="h-96" />
            )}

            <ExpenseDialogs state={dialogs} />
        </div>
    );
}

export default ExpensesPage;
