import { useAppSelector } from "../hooks";
import { useState } from "react";
import { Close, Menu } from "@mui/icons-material";
import Subheadings from "./atoms/Subheadings";
import SideNav from "./SideNav";

function Navbar() {
    const { userInfo } = useAppSelector((state) => state.auth);
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <>
            {/* Full-width Navbar */}
            <nav className="w-full fixed top-0 left-0 flex items-center justify-between px-8 py-4 bg-white shadow-md z-50">
                {/* User Greeting */}
                <span className="flex items-center gap-4 text-[1.8rem] font-medium">
                    Hey,
                    <Subheadings
                        subHeading={
                            userInfo
                                ? userInfo.user.name.split(" ")[0]
                                : "Guest"
                        }
                    />
                </span>

                {/* Menu Toggle Button */}
                <button
                    type="button"
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="icon-button p-4"
                >
                    {menuOpen ? (
                        <Close
                            style={{ fontSize: "3.6rem" }}
                            className="text-gray-700 bg-none"
                        />
                    ) : (
                        <Menu
                            style={{ fontSize: "3.6rem" }}
                            className="text-gray-700"
                        />
                    )}
                </button>
            </nav>

            <div
                className={`fixed top-24 bottom-0 right-0 overflow-y-auto w-[100%] max-w-lg bg-white shadow-lg transform ${
                    menuOpen ? "translate-x-0" : "translate-x-full"
                } transition-transform duration-300 ease-in-out`}
            >
                <SideNav />
            </div>

            {menuOpen && (
                <div
                    className="fixed top-0 left-0 w- h-full  bg-opacity-50 transition-opacity duration-300"
                    onClick={() => setMenuOpen(false)}
                ></div>
            )}
        </>
    );
}

export default Navbar;
