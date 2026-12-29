import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import CategoryIcon from "../categories/CategoryIcon";
import type { Expense } from "./expensesApi";
import { formatAmount, formatDate } from "./format";
import { UNCATEGORISED } from "./summary";

const PAGE_SIZE = 10;

interface ExpenseListProps {
    expenses: Expense[];
    onEdit: (expense: Expense) => void;
    onDelete: (expense: Expense) => void;
}

function ExpenseList({ expenses, onEdit, onDelete }: ExpenseListProps) {
    const [visible, setVisible] = useState(PAGE_SIZE);
    const hidden = expenses.length - visible;

    return (
        <>
            <ul className="divide-y">
                {expenses.slice(0, visible).map((expense) => {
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
                        </li>
                    );
                })}
            </ul>
            {hidden > 0 && (
                <div className="border-t p-3 text-center">
                    <Button
                        variant="ghost"
                        onClick={() => setVisible(visible + PAGE_SIZE)}
                    >
                        Show more ({hidden} left)
                    </Button>
                </div>
            )}
        </>
    );
}

export default ExpenseList;
