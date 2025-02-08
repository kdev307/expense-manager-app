import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { signupUser } from "../actions/authActions";
import Buttons from "../components/atoms/Buttons";
import Inputs from "../components/atoms/Inputs";
import Labels from "../components/atoms/Labels";
import { AppRegistration } from "@mui/icons-material";
import Loader from "../components/atoms/Loader";

const SignupForm = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error, userInfo } = useSelector(
        (state: any) => state.auth
    );

    const [firstName, setFirstName] = useState<string>("");
    const [lastName, setLastName] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [passwordError, setPasswordError] = useState<string>("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError("");

        if (password !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }

        dispatch(signupUser(firstName, lastName, email, password));
        navigate("/login");
    };

    return (
        <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-lg">
            <h2 className="text-center text-2xl font-semibold mb-4">Sign Up</h2>
            {error && <p className="text-red-500 text-center">{error}</p>}
            {passwordError && (
                <p className="text-red-500 text-center">{passwordError}</p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <Labels text="First Name" htmlFor="firstName" />
                <Inputs
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                />

                <Labels text="Last Name" htmlFor="lastName" />
                <Inputs
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                />

                <Labels text="Email" htmlFor="email" />
                <Inputs
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <Labels text="Password" htmlFor="password" />
                <Inputs
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <Labels text="Confirm Password" htmlFor="confirmPassword" />
                <Inputs
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                />

                {loading && <Loader />}
                <Buttons text="Register" Icon={AppRegistration} type="submit" />
            </form>
            <p>
                Already have an account? <a href="/login">Login</a>
            </p>
        </div>
    );
};

export default SignupForm;
