import type { ReactNode } from "react";
import "./App.css";
import LoginForm from "./features/auth/LoginPage";
import SignUpForm from "./features/auth/SignUpPage";
import Home from "./features/expenses/HomePage";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { useAppSelector } from "./app/hooks";
import { selectUser } from "./features/auth/authSlice";
import ManageFriends from "./features/friends/ManageFriendsPage";

const PrivateRoute = ({ children }: { children: ReactNode }) => {
    const user = useAppSelector(selectUser);
    return user ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <>
            <BrowserRouter>
                <Routes>
                    <Route
                        path="/"
                        element={
                            <PrivateRoute>
                                <Home />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/manage-friends"
                        element={
                            <PrivateRoute>
                                <ManageFriends />
                            </PrivateRoute>
                        }
                    />
                    <Route path="/login" element={<LoginForm />} />
                    <Route path="/signup" element={<SignUpForm />} />
                </Routes>
            </BrowserRouter>
        </>
    );
}

export default App;
