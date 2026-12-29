import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useGetCategoriesQuery } from "../categories/categoriesApi";
import DeleteExpenseDialog from "./DeleteExpenseDialog";
import ExpenseForm from "./ExpenseForm";
import type { ExpenseDialogsState } from "./useExpenseDialogs";

interface ExpenseDialogsProps {
    state: ExpenseDialogsState;
    onSaved?: (date: string) => void;
}

// The forms to add, edit and delete expenses, opened with useExpenseDialogs
function ExpenseDialogs({ state, onSaved }: ExpenseDialogsProps) {
    const { isFormOpen, setIsFormOpen, editing, deleting, setDeleting } = state;
    const categories = useGetCategoriesQuery();

    return (
        <>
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
                            onSaved={(date) => {
                                setIsFormOpen(false);
                                onSaved?.(date);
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
        </>
    );
}

export default ExpenseDialogs;
