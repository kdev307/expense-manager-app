import { useEffect, useState } from "react";
import AddExpenseForm from "./AddExpenseForm";
import { Bus, CalendarDays, CircleQuestionMark, Clapperboard, Frown, HeartPulse, Meh, Pencil, ReceiptText, ShoppingBag, Trash2, Utensils } from "lucide-react";
import {
    formatDate,
    getCurrentMonth,
    getMonthlySpending,
} from "../utils/expense";
import { useAppDispatch, useAppSelector } from "../hooks";
import {
    createExpense,
    deleteExpense,
    listExpenses,
    updateExpense,
} from "../actions/expenseActions";
import Loader from "./atoms/Loader";
import Subheadings from "./atoms/Subheadings";
import Errors from "./atoms/Errors";

import type { Expense, ExpenseInput } from "../types";

const categoryIcons: { [key: string]: React.ReactNode } = {
    Food: <Utensils size={36} />,
    Entertainment: <Clapperboard size={36} />,
    Transport: <Bus size={36} />,
    Shopping: <ShoppingBag size={36} />,
    Bills: <ReceiptText size={36} />,
    Health: <HeartPulse size={36} />,
    Event: <CalendarDays size={36} />,
};

function Dashboard() {
    const dispatch = useAppDispatch();
    const { userInfo } = useAppSelector((state) => state.auth);
    const { expenses, loading, error } = useAppSelector((state) => state.expenses);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const { total, categoryList } = getMonthlySpending(expenses);

    useEffect(() => {
        dispatch(listExpenses());
    }, [dispatch]);

    const toggleExpenseForm = (): void => {
        setIsModalOpen((prev) => !prev);
        if (isModalOpen) setEditingExpense(null);
    };

    const handleAddOrUpdateExpense = (expense: ExpenseInput) => {
        if (editingExpense) {
            dispatch(
                updateExpense(
                    editingExpense.id,
                    expense.title,
                    expense.category,
                    expense.amount
                )
            );
        } else {
            dispatch(
                createExpense(
                    expense.title,
                    expense.category,
                    expense.amount
                )
            );
        }
        toggleExpenseForm();
    };

    const handleDeleteExpense = (id: number) => {
        dispatch(deleteExpense(id));
    };

    const handleEditExpense = (expense: Expense) => {
        setEditingExpense(expense);
        toggleExpenseForm();
    };

    return (
        <>
            <div className="p-6 flex flex-col items-center justify-evenly gap-8 w-full mt-40">
                <h1 className="text-6xl font-bold text-[#014210]">
                    Expense Dashboard
                </h1>
                <div className="p-6 w-full flex items-center justify-evenly gap-8 shadow-md rounded-md border-r-4 border-[#014210]">
                    <h2 className="font-semibold text-6xl w-full">
                        {getCurrentMonth() + "'s Expenses"}
                    </h2>
                    <div className="flex flex-col items-center justify-center gap-8 w-full">
                        {Number(total) === 0 && (
                            <h3 className="text-2xl font-normal flex flex-col items-center justify-center gap-4">
                                <>
                                    Looks like either you are broke{" "}
                                    <Meh
                                        size={36}
                                    />
                                </>
                                <br />
                                <>
                                    or you don't need us{" "}
                                    <Frown
                                        size={36}
                                    />
                                </>
                            </h3>
                        )}
                        <h3 className="text-3xl font-medium">
                            Total Expense: ₹ {total}
                        </h3>
                        <ul className="text-3xl font-medium flex flex-col items-start justify-center gap-4">
                            Monthly Spending:
                            {categoryList.length === 0
                                ? "N/A"
                                : categoryList.map((category, index) => {
                                      return (
                                          <li
                                              key={index}
                                              className="text-2xl font-normal text-capitalize"
                                          >
                                              {category.category}:{" ₹"}
                                              {category.amount}
                                          </li>
                                      );
                                  })}
                        </ul>
                    </div>
                </div>
                <button
                    onClick={toggleExpenseForm}
                    className="p-3 bg-[#014210] text-white font-semibold rounded-lg"
                >
                    Add Expense
                </button>

                {isModalOpen && (
                    <AddExpenseForm
                        toggleExpenseForm={toggleExpenseForm}
                        onSubmit={handleAddOrUpdateExpense}
                        editingExpense={editingExpense}
                    />
                )}

                <Subheadings
                    subHeading={`${
                        userInfo?.user.name.split(" ")[0]
                    }'s Expenses`}
                />
                {loading && <Loader />}
                {error && <Errors error={error} />}

                <ul
                    className={`mt-4 p-12 ${
                        expenses.length !== 0
                            ? "grid grid-cols-4 gap-20 items-center justify-center max-h-[60rem] overflow-y-auto"
                            : ""
                    }`}
                >
                    {expenses.length === 0 ? (
                        <p className="text-3xl text-gray-500 text-center">
                            No expenses added yet.
                        </p>
                    ) : (
                        expenses.map((expense) => (
                            <li
                                key={expense.id}
                                className="flex justify-between items-center bg-white p-8 shadow-md rounded-md border-l-4 border-[#014210]"
                            >
                                <ExpenseCard
                                    expenseData={expense}
                                    onEdit={() => handleEditExpense(expense)}
                                    onDelete={() =>
                                        handleDeleteExpense(expense.id)
                                    }
                                />
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </>
    );
}

interface ExpenseCardProps {
    expenseData: Expense;
    onEdit: () => void;
    onDelete: () => void;
}

function ExpenseCard({ expenseData, onEdit, onDelete }: ExpenseCardProps) {
    return (
        <div className="p-4 flex flex-col items-start justify-evenly gap-4 w-screen">
            {categoryIcons[expenseData.category_name ?? ""] || (
                <CircleQuestionMark size={36} />
            )}
            <p className="p-4 text-2xl font-medium self-end">
                {formatDate(expenseData.date)}
            </p>
            <h3 className="text-3xl font-semibold p-4">
                {expenseData.category_name || "Other Category"}
            </h3>
            <h4 className="text-2xl font-medium">{expenseData.title}</h4>
            <h4 className="font-extrabold text-3xl">₹{expenseData.amount}</h4>
            <div className="flex gap-8 items-center justify-center p-4 self-end">
                <button
                    type="button"
                    onClick={onEdit}
                    className="icon-button"
                    aria-label={`Edit ${expenseData.title}`}
                >
                    <Pencil size={32} />
                </button>
                <button
                    type="button"
                    onClick={onDelete}
                    className="icon-button"
                    aria-label={`Delete ${expenseData.title}`}
                >
                    <Trash2 size={32} />
                </button>
            </div>
        </div>
    );
}

export default Dashboard;
