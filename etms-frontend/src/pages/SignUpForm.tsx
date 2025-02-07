// import { useState } from "react";
// import { useForm } from "react-hook-form";
// import axios from "axios";
// import { Link, useNavigate } from "react-router-dom";
// import Buttons from "../components/atoms/Buttons";
// import Inputs from "../components/atoms/Inputs";
// import Labels from "../components/atoms/Labels";
// import { AppRegistration } from "@mui/icons-material";
// import Loader from "../components/atoms/Loader";
// import Errors from "../components/atoms/Errors";

// interface SignupFormData {
//     firstName: string;
//     lastName: string;
//     email: string;
//     password: string;
//     confirmPassword: string;
// }

// function SignUpForm() {
//     const navigate = useNavigate();
//     const [loading, setLoading] = useState(false);
//     const [errorMessage, setErrorMessage] = useState<string | null>(null);

//     const { register, handleSubmit } = useForm<SignupFormData>();

//     const onSubmit = async (data: SignupFormData) => {
//         if (data.password !== data.confirmPassword) {
//             setErrorMessage("Passwords do not match");
//             return;
//         }

//         setLoading(true);
//         setErrorMessage(null);
//         try {
//             await axios.post("/users/register/", data);
//             navigate("/login");
//         } catch (error: any) {
//             setErrorMessage(
//                 error.response?.data?.message || "Something went wrong"
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-lg">
//             <h2 className="text-center text-2xl font-semibold mb-4">Sign Up</h2>
//             {errorMessage && <Errors error={errorMessage} />}

//             <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//                 <Labels text="First Name" htmlFor="firstName" />
//                 <Inputs
//                     type="text"
//                     {...register("firstName")}
//                     className="w-full border p-2 rounded-lg"
//                 />

//                 <Labels text="Last Name" htmlFor="lastName" />
//                 <Inputs
//                     type="text"
//                     {...register("lastName")}
//                     className="w-full border p-2 rounded-lg"
//                 />

//                 <Labels text="Email" htmlFor="email" />
//                 <Inputs
//                     type="email"
//                     {...register("email")}
//                     className="w-full border p-2 rounded-lg"
//                 />

//                 <Labels text="Password" htmlFor="password" />
//                 <Inputs
//                     type="password"
//                     {...register("password")}
//                     className="w-full border p-2 rounded-lg"
//                 />

//                 <Labels text="Confirm Password" htmlFor="confirmPassword" />
//                 <Inputs
//                     type="password"
//                     {...register("confirmPassword")}
//                     className="w-full border p-2 rounded-lg"
//                 />

//                 {loading && <Loader />}
//                 <Buttons
//                     text="Register"
//                     Icon={AppRegistration}
//                     type="submit"
//                     className="w-full bg-blue-500 text-white p-2 rounded-lg"
//                 />
//             </form>
//             <p>
//                 Already have an account ? <Link to="/login">Log In</Link>
//             </p>
//         </div>
//     );
// }

// export default SignUpForm;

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

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");

    useEffect(() => {
        if (userInfo) {
            navigate("/login");
        }
    }, [userInfo, navigate]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError("");

        if (password !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }

        dispatch(signupUser(firstName, lastName, email, password));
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
        </div>
    );
};

export default SignupForm;
