import { BadgeCheck, LogOut, ShieldCheck, UserPlus } from "lucide-react";
import Buttons from "./atoms/Buttons";
import { Link, useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "../hooks";
import { logoutUser } from "../actions/authActions";

function SideNav() {
    const { userInfo } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logoutUser());
        navigate("/login");
    };

    if (!userInfo) return null;

    return (
        <div className="px-20 py-40 flex flex-col items-start justify-between gap-20">
            {userInfo.user.role === "admin" ? (
                <ShieldCheck size={48} />
            ) : userInfo.user.role === "premium" ? (
                <BadgeCheck size={48} />
            ) : (
                ""
            )}
            <h1 className="font-bold text-6xl self-center">
                {userInfo.user.name}
            </h1>
            <h1 className="font-bold text-4xl self-center">
                {userInfo.user.email}
            </h1>
            {/* <h1 className="font-bold text-3xl">{userInfo.user.role}</h1> */}
            <Link
                to="/manage-friends"
                className="text-3xl font-bold flex items-center justify-center gap-8 mt-20 cursor-pointer"
            >
                <UserPlus size={36} /> Manage Friends
            </Link>
            {userInfo.user.role !== "premium" &&
                userInfo.user.role !== "admin" && (
                    <div className="text-3xl font-bold flex items-center justify-center gap-8 cursor-pointer">
                        <BadgeCheck size={36} /> Get
                        Premium
                    </div>
                )}
            <div onClick={handleLogout} className="mt-80 self-center">
                <Buttons text="Logout" Icon={LogOut} type="submit" />
            </div>
        </div>
    );
}

export default SideNav;
