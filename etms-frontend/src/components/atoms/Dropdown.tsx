interface DropdownProps {
    id: string;
    options: { id: number; name: string }[];
    value: number;
    onChange: (value: number) => void;
}

function Dropdown({ id, options, value, onChange }: DropdownProps) {
    return (
        <>
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="p-4 text-2xl my-4 mx-0 w-full box-border border rounded-md border-[#222] text-[#000] bg-[#ccc]"
            >
                {options.length > 0 ? (
                    options.map((option) => (
                        <option
                            key={option.id}
                            value={option.id}
                            className="w-full"
                        >
                            {option.name}
                        </option>
                    ))
                ) : (
                    <option disabled className="w-full">
                        NO Categories Found
                    </option>
                )}
            </select>
        </>
    );
}

export default Dropdown;
