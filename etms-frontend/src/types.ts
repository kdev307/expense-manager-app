export interface User {
    id: number;
    username: string;
    email: string;
    name: string;
    role: "admin" | "normal" | "premium";
}

// The login response, which is also what is saved in localStorage
export interface UserInfo {
    access: string;
    refresh: string;
    user: User;
}

export interface Category {
    id: number;
    name: string;
}

export interface Expense {
    id: number;
    title: string | null;
    category: number | null;
    category_name?: string;
    amount: string; // The API sends decimals as strings
    date: string;
}

export interface ExpenseInput {
    title: string;
    category: number;
    amount: number;
}
