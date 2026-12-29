import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router";
import { useAppSelector } from "./app/hooks";
import AppLayout from "./components/AppLayout";
import { selectUser } from "./features/auth/authSlice";
import LoginPage from "./features/auth/LoginPage";
import SignUpPage from "./features/auth/SignUpPage";
import DashboardPage from "./features/expenses/DashboardPage";
import ManageFriendsPage from "./features/friends/ManageFriendsPage";
import ProfilePage from "./features/profile/ProfilePage";

function RequireUser() {
    const user = useAppSelector(selectUser);
    return user ? <AppLayout user={user} /> : <Navigate to="/login" replace />;
}

function GuestsOnly() {
    const user = useAppSelector(selectUser);
    return user ? <Navigate to="/" replace /> : <Outlet />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<RequireUser />}>
                    <Route index element={<DashboardPage />} />
                    <Route
                        path="manage-friends"
                        element={<ManageFriendsPage />}
                    />
                    <Route path="profile" element={<ProfilePage />} />
                </Route>
                <Route element={<GuestsOnly />}>
                    <Route path="login" element={<LoginPage />} />
                    <Route path="signup" element={<SignUpPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
