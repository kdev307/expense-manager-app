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
            className={`w-full p-4 text-2xl box-border border rounded-md border-[#222] text-[#000] placeholder:-[#222] placeholder:text-xl placeholder-opacity-50 bg-[#eee] ${className}`}
        />
    );
}

export default Inputs;
