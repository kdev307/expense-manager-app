import { Add, Close, Edit } from "@mui/icons-material";
import { useEffect, useState } from "react";
import Labels from "./atoms/Labels";
import Inputs from "./atoms/Inputs";
import Buttons from "./atoms/Buttons";
import { useDispatch, useSelector } from "react-redux";
import { listCategories } from "../actions/categoriesActions";
import Dropdown from "./atoms/Dropdown";

interface Expense {
    id: number;
    category: number;
    amount: number;
    title: string;
}

interface AddExpenseFormProps {
    toggleExpenseForm: () => void;
    onSubmit: (expense: Expense) => void;
    editingExpense?: Expense | null;
}

function AddExpenseForm({
    toggleExpenseForm,
    onSubmit,
    editingExpense,
}: AddExpenseFormProps) {
    const dispatch = useDispatch();
    const { categories } = useSelector((state: any) => state.categories) || {
        categories: [],
    };

    const [title, setTitle] = useState<string>("");
    const [category, setCategory] = useState<number>(1);
    const [amount, setAmount] = useState<number>(0);

    useEffect(() => {
        dispatch(listCategories());
        if (editingExpense) {
            setTitle(editingExpense.title);
            setCategory(editingExpense.category);
            setAmount(editingExpense.amount);
        }
    }, [dispatch, editingExpense]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            id: editingExpense?.id || Date.now(),
            title,
            category,
            amount,
        });

        setTitle("");
        setCategory(1);
        setAmount(0);
        setImmediate(() => toggleExpenseForm());
        // toggleExpenseForm();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-50 backdrop-blur-sm "
            onClick={toggleExpenseForm}
        >
            <div
                className="relative w-11/12 max-w-2xl bg-white rounded-lg p-12 border-2 border-[#333]"
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="absolute top-4 right-8 text-4xl text-[#222]"
                    onClick={toggleExpenseForm}
                >
                    <Close style={{ fontSize: "3.2rem" }} />
                </div>

                <h1 className="text-5xl text-[#222] font-bold text-center flex items-center gap-4 justify-center">
                    {editingExpense ? "Edit Expense" : "Add Expense"}
                </h1>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col items-center justify-center gap-6 mt-6"
                >
                    <div>
                        <Labels text="Title" htmlFor="title" />
                        <Inputs
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div>
                        <Labels text="Category" htmlFor="category" />
                        <Dropdown
                            id="category"
                            options={categories}
                            value={category}
                            onChange={setCategory}
                        />
                    </div>

                    <div>
                        <Labels text="Amount" htmlFor="amount" />
                        <Inputs
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(Number(e.target.value))}
                        />
                    </div>

                    <Buttons
                        text={editingExpense ? "Update Expense" : "Add Expense"}
                        Icon={editingExpense ? Edit : Add}
                        type="submit"
                    />
                </form>
            </div>
        </div>
    );
}

export default AddExpenseForm;
