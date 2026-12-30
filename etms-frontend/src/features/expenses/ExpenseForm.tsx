import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAppSelector } from "@/app/hooks";
import SubmitButton from "@/components/SubmitButton";
import TextField from "@/components/TextField";
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";
import { showServerErrors } from "@/lib/errors";
import type { Category } from "../categories/categoriesApi";
import { selectActiveAccount } from "../sharing/activeAccountSlice";
import {
    useAddExpenseMutation,
    useUpdateExpenseMutation,
    type Expense,
} from "./expensesApi";
import { toDateString } from "./format";

const EARLIEST_DATE = "2000-01-01"; // The API has the same limit

const schema = z.object({
    title: z.string().trim().min(1, "Enter a title."),
    category: z.string().min(1, "Choose a category."),
    amount: z
        .string()
        .trim()
        .regex(
            /^\d{1,8}(\.\d{1,2})?$/,
            "Enter an amount such as 250 or 99.50."
        )
        .refine((amount) => Number(amount) > 0, {
            message: "The amount must be more than zero.",
        }),
    date: z.iso
        .date("Choose a date.")
        .refine((date) => date >= EARLIEST_DATE, {
            message: "The date must be after 1999.",
        })
        .refine((date) => date <= toDateString(new Date()), {
            message: "The date cannot be in the future.",
        }),
});

interface ExpenseFormProps {
    expense: Expense | null; // null adds a new expense
    categories: Category[];
    onSaved: (date: string) => void;
}

function ExpenseForm({ expense, categories, onSaved }: ExpenseFormProps) {
    const account = useAppSelector(selectActiveAccount);
    const [addExpense] = useAddExpenseMutation();
    const [updateExpense] = useUpdateExpenseMutation();
    const { register, handleSubmit, setError, formState } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            title: expense?.title ?? "",
            category: expense?.category ? String(expense.category) : "",
            amount: expense ? String(Number(expense.amount)) : "",
            date: expense?.date ?? toDateString(new Date()),
        },
    });
    const { errors, isSubmitting } = formState;

    const onSubmit = handleSubmit(async ({ title, category, amount, date }) => {
        const values = {
            title,
            category: Number(category),
            amount: Number(amount),
            date,
            account: account?.id,
        };
        const { error } = expense
            ? await updateExpense({ id: expense.id, ...values })
            : await addExpense(values);
        if (error) {
            showServerErrors(
                error,
                ["title", "category", "amount", "date"],
                setError,
                "Could not save the expense. Please try again."
            );
            return;
        }
        toast.success(expense ? "Expense updated" : "Expense added");
        onSaved(date);
    });

    return (
        <form onSubmit={onSubmit} noValidate>
            <FieldGroup>
                <TextField
                    id="title"
                    label="Title"
                    placeholder="Team lunch"
                    autoComplete="off"
                    error={errors.title}
                    {...register("title")}
                />
                <Field data-invalid={!!errors.category}>
                    <FieldLabel htmlFor="category">Category</FieldLabel>
                    <NativeSelect
                        id="category"
                        aria-invalid={!!errors.category}
                        aria-describedby={
                            errors.category ? "category-error" : undefined
                        }
                        {...register("category")}
                    >
                        <NativeSelectOption value="" disabled>
                            Choose a category
                        </NativeSelectOption>
                        {categories.map(({ id, name }) => (
                            <NativeSelectOption key={id} value={String(id)}>
                                {name}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                    <FieldError id="category-error">
                        {errors.category?.message}
                    </FieldError>
                </Field>
                <TextField
                    id="amount"
                    label="Amount (₹)"
                    inputMode="decimal"
                    placeholder="0.00"
                    autoComplete="off"
                    error={errors.amount}
                    {...register("amount")}
                />
                <TextField
                    id="date"
                    label="Date"
                    type="date"
                    min={EARLIEST_DATE}
                    max={toDateString(new Date())}
                    error={errors.date}
                    {...register("date")}
                />
                <FieldError>{errors.root?.message}</FieldError>
                <SubmitButton pending={isSubmitting}>
                    {expense ? "Save changes" : "Add expense"}
                </SubmitButton>
            </FieldGroup>
        </form>
    );
}

export default ExpenseForm;
