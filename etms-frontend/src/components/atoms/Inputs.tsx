interface InputProps {
    type: string;
    placeholder?: string;
    value?: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    className?: string;
}

function Inputs({ type, placeholder, value, onChange, className }: InputProps) {
    return (
        <input
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className={`w-full p-4 text-lg my-4 mx-0 box-border border rounded-md border-[#ccc] text-[#000] bg-[#f8f6f6] ${className}`}
        />
    );
}

export default Inputs;
