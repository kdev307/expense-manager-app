import { Download } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { useAppSelector } from "@/app/hooks";
import { Button, buttonVariants } from "@/components/ui/button";
import { selectUser } from "../auth/authSlice";
import { hasPremium } from "../auth/session";
import { useExportExpensesMutation, type ExpenseQuery } from "./expensesApi";

// Downloads all matching expenses, on every page
function ExportButton({ query }: { query: ExpenseQuery }) {
    const user = useAppSelector(selectUser);
    const [exportExpenses, { isLoading }] = useExportExpensesMutation();

    if (!user || !hasPremium(user)) {
        return (
            <Link
                to="/premium"
                title="Needs Premium"
                className={buttonVariants({ variant: "outline" })}
            >
                <Download />
                Export
            </Link>
        );
    }

    const download = async () => {
        const { data, error } = await exportExpenses(query);
        if (error) {
            toast.error("Could not export your expenses. Please try again.");
            return;
        }
        // Reading the text removed the mark that makes Excel use UTF-8
        const file = new Blob(["\uFEFF", data], { type: "text/csv" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(file);
        link.download = "expenses.csv";
        link.click();
        URL.revokeObjectURL(link.href);
    };

    return (
        <Button variant="outline" disabled={isLoading} onClick={download}>
            <Download />
            Export
        </Button>
    );
}

export default ExportButton;
