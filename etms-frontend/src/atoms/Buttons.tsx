import { ElementType } from "react";

interface ButtonProps {
    text: string;
    Icon?: ElementType;
    onClick: () => void;
    type?: "button" | "submit" | "reset";
    className?: string;
}

function Buttons({
    text,
    Icon,
    onClick,
    type = "button",
    className,
}: ButtonProps) {
    return (
        <button className={`${className}`} type={type} onClick={onClick}>
            {text}
            {Icon && <Icon />}
        </button>
    );
}

export default Buttons;
