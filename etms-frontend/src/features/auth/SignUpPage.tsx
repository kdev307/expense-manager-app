import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { getErrorMessage } from "../../lib/errors";
import { useSignUpMutation } from "./authApi";
import Buttons from "../../components/atoms/Buttons";
import Inputs from "../../components/atoms/Inputs";
import Labels from "../../components/atoms/Labels";
import { UserPlus } from "lucide-react";
import Loader from "../../components/atoms/Loader";
import Errors from "../../components/atoms/Errors";
import Subheadings from "../../components/atoms/Subheadings";

const SignupForm = () => {
    const navigate = useNavigate();
    const [signUp, { isLoading, error }] = useSignUpMutation();

    const [firstName, setFirstName] = useState<string>("");
    const [lastName, setLastName] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [passwordError, setPasswordError] = useState<string>("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError("");

        if (password !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }

        const { error } = await signUp({
            first_name: firstName,
            last_name: lastName,
            email,
            password,
        });
        if (!error) navigate("/login");
    };

    return (
        <div className="w-xl mx-auto my-36 p-6 bg-white shadow-lg rounded-lg">
            {/* <h2 className="text-center text-2xl font-semibold mb-4">Sign Up</h2> */}
            <Subheadings subHeading="Sign Up" />
            {error && <Errors error={getErrorMessage(error, "Signup failed")} />}
            {passwordError && <Errors error={passwordError} />}

            <form
                onSubmit={handleSubmit}
                className="w-full flex flex-col items-center justify-center gap-4 py-6 px-12"
            >
                <Labels text="First Name" htmlFor="firstName" />
                <Inputs
                    id="firstName"
                    type="text"
                    placeholder="John"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                />

                <Labels text="Last Name" htmlFor="lastName" />
                <Inputs
                    id="lastName"
                    type="text"
                    placeholder="Doe"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                />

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
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <Labels text="Confirm Password" htmlFor="confirmPassword" />
                <Inputs
                    id="confirmPassword"
                    type="password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                />

                {isLoading && <Loader />}
                <Buttons
                    text="Register"
                    Icon={UserPlus}
                    type="submit"
                    className="flex items-center justify-center gap-4"
                />
            </form>
            <p className="text-2xl">
                Already have an account ?{" "}
                <Link to="/login" className=" font-semibold">
                    Log In
                </Link>
            </p>
        </div>
    );
};

export default SignupForm;
