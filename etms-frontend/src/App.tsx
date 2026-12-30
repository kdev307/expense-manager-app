import { useState } from "react";
import {
    BrowserRouter,
    Navigate,
    Outlet,
    Route,
    Routes,
    useLocation,
} from "react-router";
import { useAppSelector } from "./app/hooks";
import AppLayout from "./components/AppLayout";
import { selectUser } from "./features/auth/authSlice";
import LoginPage from "./features/auth/LoginPage";
import SignUpPage from "./features/auth/SignUpPage";
import DashboardPage from "./features/expenses/DashboardPage";
import ExpensesPage from "./features/expenses/ExpensesPage";
import ManageFriendsPage from "./features/friends/ManageFriendsPage";
import PremiumPage from "./features/premium/PremiumPage";
import ProfilePage from "./features/profile/ProfilePage";
import InvitationPage from "./features/sharing/InvitationPage";
import SharingPage from "./features/sharing/SharingPage";

function RequireUser() {
    const user = useAppSelector(selectUser);
    const location = useLocation();
    // Logging in leads to the page that was opened without a session. After
    // logging out it leads to the dashboard, as someone else may log in.
    const [startedLoggedIn] = useState(user !== null);
    return user ? (
        <AppLayout user={user} />
    ) : (
        <Navigate
            to="/login"
            replace
            state={startedLoggedIn ? null : { from: location }}
        />
    );
}

function GuestsOnly() {
    const user = useAppSelector(selectUser);
    const { state } = useLocation();
    // Back to the page that asked for the login
    return user ? <Navigate to={state?.from ?? "/"} replace /> : <Outlet />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<RequireUser />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="expenses" element={<ExpensesPage />} />
                    <Route
                        path="manage-friends"
                        element={<ManageFriendsPage />}
                    />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="premium" element={<PremiumPage />} />
                    <Route path="sharing" element={<SharingPage />} />
                </Route>
                <Route element={<GuestsOnly />}>
                    <Route path="login" element={<LoginPage />} />
                    <Route path="signup" element={<SignUpPage />} />
                </Route>
                <Route path="invitation/:token" element={<InvitationPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
