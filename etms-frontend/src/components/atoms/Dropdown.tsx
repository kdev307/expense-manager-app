import React from "react";

interface DropdownProps {
    id: string;
    label: string;
    options: { id: number; name: string }[];
    value: number;
    onChange: (value: number) => void;
}

function Dropdown({ id, label, options, value, onChange }: DropdownProps) {
    return (
        <>
            <div>
                <label htmlFor={id} className="block text-lg font-medium">
                    {label}
                </label>
                <select
                    id={id}
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="p-4 text-lg my-4 mx-0 w-full box-border border rounded-md border-[#ccc] text-[#000] bg-[#f8f6f6]"
                >
                    {options.length > 0 ? (
                        options.map((option) => (
                            <option key={option.id} value={option.id}>
                                {option.name}
                            </option>
                        ))
                    ) : (
                        <option disabled>NO Categories Found</option>
                    )}
                </select>
            </div>
        </>
    );
}

export default Dropdown;
