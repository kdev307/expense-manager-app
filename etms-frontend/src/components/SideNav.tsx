import {
    AdminPanelSettings,
    Logout,
    WorkspacePremium,
} from "@mui/icons-material";
import Buttons from "./atoms/Buttons";
import { useNavigate } from "react-router-dom";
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
        <div className="px-4 my-20 flex flex-col items-center justify-center gap-8">
            {userInfo.user.role === "admin" ? (
                <AdminPanelSettings style={{ fontSize: "4.8rem" }} />
            ) : userInfo.user.role === "premium" ? (
                <WorkspacePremium style={{ fontSize: "4.8rem" }} />
            ) : (
                ""
            )}
            <h1 className="font-bold text-3xl">{userInfo.user.name}</h1>
            <h1 className="font-bold text-3xl">{userInfo.user.email}</h1>
            <h1 className="font-bold text-3xl">{userInfo.user.role}</h1>
            <div onClick={handleLogout}>
                <Buttons text="Logout" Icon={Logout} type="submit" />
            </div>
        </div>
    );
}

export default SideNav;
