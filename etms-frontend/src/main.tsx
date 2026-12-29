import { ThemeProvider } from "next-themes";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App";
import { store } from "./app/store";
import { Toaster } from "./components/ui/sonner";
import "./index.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Provider store={store}>
            {/* The script only helps server-rendered pages, and React warns
                about it here, so mark it as something not to run */}
            <ThemeProvider
                attribute="class"
                disableTransitionOnChange
                scriptProps={{ type: "application/json" }}
            >
                <App />
                <Toaster position="top-center" />
            </ThemeProvider>
        </Provider>
    </StrictMode>
);
