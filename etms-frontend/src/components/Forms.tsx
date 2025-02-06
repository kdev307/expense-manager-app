import { useState, FormEvent } from "react";
import Buttons from "./Buttons";

export default function Forms() {
    const [isSignUp, setIsSignUp] = useState(false);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        alert(isSignUp ? "Account Created" : "Logged In");
    };

    return (
        <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-lg">
            <h2 className="text-center text-2xl font-semibold mb-4">
                {isSignUp ? "Sign Up" : "Log In"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                {isSignUp && (
                    <>
                        <div>
                            <label
                                htmlFor="firstName"
                                className="block text-gray-700"
                            >
                                First Name:
                            </label>
                            <input
                                type="text"
                                name="firstName"
                                id="firstName"
                                placeholder="John"
                                className="w-full border p-2 rounded-lg"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="lastName"
                                className="block text-gray-700"
                            >
                                Last Name:
                            </label>
                            <input
                                type="text"
                                name="lastName"
                                id="lastName"
                                placeholder="Doe"
                                className="w-full border p-2 rounded-lg"
                            />
                        </div>
                    </>
                )}

                <div>
                    <label htmlFor="email" className="block text-gray-700">
                        Email:
                    </label>
                    <input
                        type="email"
                        name="email"
                        id="email"
                        placeholder="john.doe@example.com"
                        className="w-full border p-2 rounded-lg"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="block text-gray-700">
                        Password:
                    </label>
                    <input
                        type="password"
                        name="password"
                        id="password"
                        placeholder="Enter Password"
                        className="w-full border p-2 rounded-lg"
                    />
                </div>

                {isSignUp && (
                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="block text-gray-700"
                        >
                            Confirm Password:
                        </label>
                        <input
                            type="password"
                            name="confirmPassword"
                            id="confirmPassword"
                            placeholder="Re-enter Password"
                            className="w-full border p-2 rounded-lg"
                        />
                    </div>
                )}

                <Buttons text={isSignUp ? "Register" : "Login"} />

                <p className="text-center mt-4 cursor-pointer">
                    {isSignUp
                        ? "Already have an account?"
                        : "Don't have an account?"}{" "}
                    <p
                        onClick={() => setIsSignUp(!isSignUp)}
                        className="text-blue-500 underline"
                    >
                        {isSignUp ? "Log In" : "Sign Up"}
                    </p>
                </p>
            </form>
        </div>
    );
}
