// // import { useState } from "react";
// import { useForm } from "react-hook-form";
// // import axios from "axios";
// import { Link, useNavigate } from "react-router-dom";
// import Buttons from "../components/atoms/Buttons";
// import Inputs from "../components/atoms/Inputs";
// import Labels from "../components/atoms/Labels";
// import { Login } from "@mui/icons-material";
// import Loader from "../components/atoms/Loader";
// import { loginUser } from "../actions/authActions";
// import { useDispatch, useSelector } from "react-redux";
// import { useEffect } from "react";

// interface LoginFormData {
//     email: string;
//     password: string;
// }

// function LoginForm() {
//     const dispatch = useDispatch();
//     const navigate = useNavigate();
//     const { loading, error, userInfo } = useSelector(
//         (state: any) => state.auth
//     );

//     const { register, handleSubmit, getValues } = useForm<LoginFormData>();

//     useEffect(() => {
//         if (userInfo) {
//             navigate("/");
//         }
//     }, [userInfo, navigate]);

//     const onSubmit = () => {
//         const data = getValues();
//         console.log("Submitting login form:", data);
//         dispatch(loginUser(data.email, data.password));
//     };

//     return (
//         <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-lg">
//             <h2 className="text-center text-2xl font-semibold mb-4">Log In</h2>
//             {error && <p className="text-red-500 text-center">{error}</p>}

//             <form
//                 onSubmit={handleSubmit(onSubmit)}
//                 className="form-container flex flex-col gap-12 items-center justify-center text-left rounded-2xl"
//             >
//                 <Labels text="Email" htmlFor="email" />
//                 <Inputs
//                     type="email"
//                     {...register("email")}
//                     // className="w-full border p-2 rounded-lg"
//                 />

//                 <Labels text="Password" htmlFor="password" />
//                 <Inputs
//                     type="password"
//                     {...register("password")}
//                     // className="w-full border p-2 rounded-lg"
//                 />

//                 {loading && <Loader />}
//                 <Buttons
//                     text="Login"
//                     Icon={Login}
//                     type="submit"
//                     // className="w-full bg-blue-500 text-white p-2 rounded-lg"
//                 />
//             </form>
//             <p>
//                 Don't an account ? <Link to="/signup">Sign Up</Link>
//             </p>
//         </div>
//     );
// }

// export default LoginForm;

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../actions/authActions";
import Buttons from "../components/atoms/Buttons";
import Inputs from "../components/atoms/Inputs";
import Labels from "../components/atoms/Labels";
import { Login } from "@mui/icons-material";
import Loader from "../components/atoms/Loader";

const LoginForm = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error, userInfo } = useSelector(
        (state: any) => state.auth
    );

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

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
        <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-lg">
            <h2 className="text-center text-2xl font-semibold mb-4">Log In</h2>
            {error && <p className="text-red-500 text-center">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-4">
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

                {loading && <Loader />}
                <Buttons text="Login" Icon={Login} type="submit" />
            </form>
            <p>
                Don't have an account? <a href="/signup">Sign Up</a>
            </p>
        </div>
    );
};

export default LoginForm;
