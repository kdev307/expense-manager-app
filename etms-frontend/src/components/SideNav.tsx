import {
    AdminPanelSettings,
    GroupAdd,
    Logout,
    WorkspacePremium,
} from "@mui/icons-material";
import Buttons from "./atoms/Buttons";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../actions/authActions";

function SideNav() {
    const { userInfo } = useSelector((state: any) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logoutUser());
        navigate("/login");
    };

    console.log("User Info: ", userInfo);

    return (
        <div className="px-20 mt-40 flex flex-col items-start justify-between gap-20">
            {userInfo.user.role === "admin" ? (
                <AdminPanelSettings style={{ fontSize: "4.8rem" }} />
            ) : userInfo.user.role === "premium" ? (
                <WorkspacePremium style={{ fontSize: "4.8rem" }} />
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
                <GroupAdd style={{ fontSize: "3.6rem" }} /> Manage Friends
            </Link>
            {userInfo.user.role !== "premium" &&
                userInfo.user.role !== "admin" && (
                    <div className="text-3xl font-bold flex items-center justify-center gap-8 cursor-pointer">
                        <WorkspacePremium style={{ fontSize: "3.6rem" }} /> Get
                        Premium
                    </div>
                )}
            <div onClick={handleLogout} className="mt-80 self-center">
                <Buttons text="Logout" Icon={Logout} type="submit" />
            </div>
        </div>
    );
}

export default SideNav;
