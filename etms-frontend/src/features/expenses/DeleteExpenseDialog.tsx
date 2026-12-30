import { toast } from "sonner";
import { useAppSelector } from "@/app/hooks";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { selectActiveAccount } from "../sharing/activeAccountSlice";
import { useDeleteExpenseMutation, type Expense } from "./expensesApi";
import { formatAmount } from "./format";

interface DeleteExpenseDialogProps {
    expense: Expense;
    onClose: () => void;
}

function DeleteExpenseDialog({ expense, onClose }: DeleteExpenseDialogProps) {
    const account = useAppSelector(selectActiveAccount);
    const [deleteExpense, { isLoading }] = useDeleteExpenseMutation();

    const handleDelete = async () => {
        const { error } = await deleteExpense({
            id: expense.id,
            account: account?.id,
        });
        if (error) {
            toast.error("Could not delete the expense. Please try again.");
        } else {
            toast.success("Expense deleted");
        }
        onClose();
    };

    return (
        <AlertDialog open onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete this expense?</AlertDialogTitle>
                    <AlertDialogDescription>
                        {expense.title || "This expense"} (
                        {formatAmount(expense.amount)}) will be deleted
                        permanently.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        variant="destructive"
                        disabled={isLoading}
                        onClick={handleDelete}
                    >
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

export default DeleteExpenseDialog;
