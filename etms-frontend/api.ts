import axios from "axios";
import BASE_URL from "./config";

const API = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export const getAuthHeaders = () => {
    const token = localStorage.getItem("access");
    // console.log("Token used for API requests:", localStorage.getItem("access"));

    if (!token) {
        console.warn("No auth token found! User might be logged out.");
        return {};
    }
    // console.log("🛠️ Using token:", token);
    return { Authorization: `Bearer ${token}` };
};

export default API;
