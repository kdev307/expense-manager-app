import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import CategoryIcon from "../categories/CategoryIcon";
import type { Expense } from "./expensesApi";
import { formatAmount, formatDate } from "./format";
import { UNCATEGORISED } from "./summary";

interface ExpenseListProps {
    expenses: Expense[];
    canEdit: boolean;
    onEdit: (expense: Expense) => void;
    onDelete: (expense: Expense) => void;
}

function ExpenseList({
    expenses,
    canEdit,
    onEdit,
    onDelete,
}: ExpenseListProps) {
    return (
        <ul aria-label="Expenses" className="divide-y">
            {expenses.map((expense) => {
                const category = expense.category_name ?? UNCATEGORISED;
                const title = expense.title || category;
                return (
                    <li
                        key={expense.id}
                        className="flex items-center gap-3 px-4 py-3"
                    >
                        <CategoryIcon name={category} />
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{title}</p>
                            <p className="text-xs text-muted-foreground sm:text-sm">
                                {category} · {formatDate(expense.date)}
                            </p>
                        </div>
                        <p className="font-medium tabular-nums">
                            {formatAmount(expense.amount)}
                        </p>
                        {canEdit && (
                            <div className="flex">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Edit ${title}`}
                                    onClick={() => onEdit(expense)}
                                >
                                    <Pencil />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Delete ${title}`}
                                    onClick={() => onDelete(expense)}
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

export default ExpenseList;
