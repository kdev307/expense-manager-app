import { useState, useEffect } from "react";
import { useAppSelector } from "../../app/hooks";
import { Link, useNavigate } from "react-router";
import { useLogInMutation } from "./authApi";
import { selectUser } from "./authSlice";
import Buttons from "../../components/atoms/Buttons";
import Inputs from "../../components/atoms/Inputs";
import Labels from "../../components/atoms/Labels";
import { LogIn } from "lucide-react";
import Loader from "../../components/atoms/Loader";
import Subheadings from "../../components/atoms/Subheadings";
import Errors from "../../components/atoms/Errors";

function LoginForm() {
    const navigate = useNavigate();
    const user = useAppSelector(selectUser);
    const [logIn, { isLoading, error }] = useLogInMutation();

    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");

    useEffect(() => {
        if (user) {
            navigate("/");
        }
    }, [user, navigate]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        logIn({ email, password });
    };

    return (
        <div className="w-xl mx-auto p-6 my-80 bg-white shadow-lg rounded-lg">
            {/* <h2 className="text-center text-2xl font-semibold mb-4">Log In</h2> */}
            <Subheadings subHeading="Log In" />
            {error && <Errors error="Login failed" />}

            <form
                onSubmit={handleSubmit}
                className="w-full flex flex-col items-center justify-center gap-4 py-6 px-12"
            >
                <Labels text="Email" htmlFor="email" />
                <Inputs
                    id="email"
                    type="email"
                    placeholder="john.doe@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <Labels text="Password" htmlFor="password" />
                <Inputs
                    id="password"
                    type="password"
                    placeholder="Enter your registered password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {isLoading && <Loader />}
                <Buttons text="Login" Icon={LogIn} type="submit" />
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
