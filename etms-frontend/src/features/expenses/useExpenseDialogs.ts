import { useState } from "react";
import type { Expense } from "./expensesApi";

export function useExpenseDialogs() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editing, setEditing] = useState<Expense | null>(null);
    const [deleting, setDeleting] = useState<Expense | null>(null);

    // Null adds a new expense
    const openForm = (expense: Expense | null) => {
        setEditing(expense);
        setIsFormOpen(true);
    };
    return {
        isFormOpen,
        setIsFormOpen,
        editing,
        openForm,
        deleting,
        setDeleting,
    };
}

export type ExpenseDialogsState = ReturnType<typeof useExpenseDialogs>;
