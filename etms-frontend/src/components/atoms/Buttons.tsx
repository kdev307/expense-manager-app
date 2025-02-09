import { ElementType } from "react";

interface ButtonProps {
    text: string;
    Icon?: ElementType;
    // onClick: () => void;
    type?: "button" | "submit" | "reset";
    className?: string;
}

function Buttons({
    text,
    Icon,
    // onClick,
    type = "button",
    className,
}: ButtonProps) {
    return (
        <button
            className={`flex items-center justify-center gap-4 w-full -mx-4 my-8 font-bold text-3xl ${className}`}
            type={type}
        >
            {text}
            {Icon && <Icon style={{ fontSize: "2.4rem" }} />}
        </button>
    );
}

export default Buttons;
