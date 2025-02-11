import { useEffect, useState } from "react";
import AddExpenseForm from "./AddExpenseForm";
import {
    Commute,
    Delete,
    Edit,
    Event,
    HealthAndSafety,
    Movie,
    QuestionMark,
    ReceiptLong,
    Restaurant,
    SentimentNeutral,
    SentimentVeryDissatisfied,
    Store,
} from "@mui/icons-material";
import {
    formatDate,
    getCurrentMonth,
    getMonthlySpending,
} from "../utils/expense";
import { useDispatch, useSelector } from "react-redux";
import {
    createExpense,
    deleteExpense,
    listExpenses,
    updateExpense,
} from "../actions/expenseActions";
import Loader from "./atoms/Loader";
import Subheadings from "./atoms/Subheadings";
import Errors from "./atoms/Errors";

interface Expense {
    id: number;
    category: number;
    category_name?: string;
    amount: number;
    title: string;
}

const categoryIcons: { [key: string]: React.ReactNode } = {
    Food: <Restaurant style={{ fontSize: "3.6rem" }} />,
    Entertainment: <Movie style={{ fontSize: "3.6rem" }} />,
    Transport: <Commute style={{ fontSize: "3.6rem" }} />,
    Shopping: <Store style={{ fontSize: "3.6rem" }} />,
    Bills: <ReceiptLong style={{ fontSize: "3.6rem" }} />,
    Health: <HealthAndSafety style={{ fontSize: "3.6rem" }} />,
    Event: <Event style={{ fontSize: "3.6rem" }} />,
};

function Dashboard() {
    const dispatch = useDispatch();
    const { userInfo } = useSelector((state: any) => state.auth);
    const { expenses, loading, error } = useSelector(
        (state: any) => state.expenses
    );

    const { categories } = useSelector((state: any) => state.categories) || {
        categories: [],
    };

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

    const handleAddOrUpdateExpense = (expense: Expense) => {
        if (editingExpense) {
            dispatch(
                updateExpense(
                    editingExpense.id,
                    expense.title,
                    Number(expense.category),
                    expense.amount
                )
            );
        } else {
            dispatch(
                createExpense(
                    expense.title,
                    Number(expense.category),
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
                                    <SentimentNeutral
                                        style={{ fontSize: "3.6rem" }}
                                    />
                                </>
                                <br />
                                <>
                                    or you don't need us{" "}
                                    <SentimentVeryDissatisfied
                                        style={{ fontSize: "3.6rem" }}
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
                        userInfo.user.name.split(" ")[0]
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
            {categoryIcons[expenseData.category_name] || (
                <QuestionMark style={{ fontSize: "3.6rem" }} />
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
                <div
                    onClick={onEdit}
                    // className="text-blue-500 hover:text-blue-700"
                    className="cursor-pointer"
                >
                    <Edit style={{ fontSize: "3.2rem" }} />
                </div>
                <div
                    onClick={onDelete}
                    // className="text-red-500 hover:text-red-700"
                    className="cursor-pointer"
                >
                    <Delete style={{ fontSize: "3.2rem" }} />
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
