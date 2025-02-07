import { useDispatch, useSelector } from "react-redux";
import Buttons from "./atoms/Buttons";
import Subheadings from "./atoms/Subheadings";
import { Logout, Menu } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../actions/authActions";

function Navbar() {
    const { userInfo } = useSelector((state: any) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logoutUser());
        navigate("/login");
    };

    return (
        <nav className=" p-4 px-8">
            <span>
                Hey,
                <Subheadings subHeading={userInfo ? userInfo.name : ""} />
            </span>
            <Menu />
            <div onClick={handleLogout}>
                <Buttons
                    text="Logout"
                    Icon={Logout}
                    type="submit"
                    // onClick={handleLogout}
                    className="w-full bg-blue-500 text-white p-2 rounded-lg"
                />
            </div>
        </nav>
    );
}

export default Navbar;
