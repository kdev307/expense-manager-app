import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../actions/authActions";
import Buttons from "../components/atoms/Buttons";
import Inputs from "../components/atoms/Inputs";
import Labels from "../components/atoms/Labels";
import { Login } from "@mui/icons-material";
import Loader from "../components/atoms/Loader";
import Subheadings from "../components/atoms/Subheadings";
import Errors from "../components/atoms/Errors";

function LoginForm() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error, userInfo } = useSelector(
        (state: any) => state.auth
    );

    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");

    useEffect(() => {
        if (userInfo) {
            navigate("/");
        }
    }, [userInfo, navigate]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Submitting login form:", { email, password });
        dispatch(loginUser(email, password));
    };

    return (
        <div className="w-xl mx-auto p-6 my-80 bg-white shadow-lg rounded-lg">
            {/* <h2 className="text-center text-2xl font-semibold mb-4">Log In</h2> */}
            <Subheadings subHeading="Log In" />
            {error && <Errors error={error} />}

            <form
                onSubmit={handleSubmit}
                className="w-full flex flex-col items-center justify-center gap-4 py-6 px-12"
            >
                <Labels text="Email" htmlFor="email" />
                <Inputs
                    type="email"
                    placeholder="john.doe@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <Labels text="Password" htmlFor="password" />
                <Inputs
                    type="password"
                    placeholder="Enter your registered password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {loading && <Loader />}
                <Buttons text="Login" Icon={Login} type="submit" />
            </form>
            <p className="text-2xl">
                Don't have an account?{" "}
                <Link to="/signup" className=" font-semibold">
                    Sign Up
                </Link>
            </p>
        </div>
    );
}

export default LoginForm;
