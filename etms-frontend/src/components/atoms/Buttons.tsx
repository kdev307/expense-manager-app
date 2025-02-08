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
            className={`bg-[var(--primary-background)] text-[var(--primary-foreground)] ${className}`}
            type={type}
        >
            {text}
            {Icon && <Icon style={{ fontSize: "2.8rem" }} />}
        </button>
    );
}

export default Buttons;
