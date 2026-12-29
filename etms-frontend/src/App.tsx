import type { ReactNode } from "react";
import "./App.css";
import LoginForm from "./pages/LoginForm";
import SignUpForm from "./pages/SignUpForm";
import Home from "./pages/Home";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { useAppSelector } from "./hooks";
import ManageFriends from "./pages/ManageFriends";

const PrivateRoute = ({ children }: { children: ReactNode }) => {
    const { userInfo } = useAppSelector((state) => state.auth);
    return userInfo ? children : <Navigate to="/login" />;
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
