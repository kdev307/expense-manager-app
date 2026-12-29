import { useEffect, useEffectEvent, useState } from "react";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";
import { useGetCategoriesQuery } from "../categories/categoriesApi";
import { UNCATEGORISED } from "./summary";

// All are empty when not used
export interface Filters {
    search: string;
    category: string;
    from: string;
    to: string;
    sort: string;
}

const NO_FILTERS = { search: "", category: "", from: "", to: "", sort: "" };

const sortOptions = [
    { value: "", label: "Newest first" },
    { value: "date", label: "Oldest first" },
    { value: "-amount", label: "Highest amount" },
    { value: "amount", label: "Lowest amount" },
    { value: "title", label: "Title, A to Z" },
];

interface ExpenseFiltersProps {
    filters: Filters;
    onChange: (changes: Partial<Filters>) => void;
}

function ExpenseFilters({ filters, onChange }: ExpenseFiltersProps) {
    const { data: categories = [] } = useGetCategoriesQuery();

    return (
        <div
            role="search"
            className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[1.8fr_1.2fr_1.4fr_1.2fr_1.2fr_auto]"
        >
            <div className="max-lg:col-span-2">
                <SearchField
                    value={filters.search}
                    onChange={(search) => onChange({ search })}
                />
            </div>
            <Field>
                <FieldLabel htmlFor="filter-category">Category</FieldLabel>
                <NativeSelect
                    id="filter-category"
                    value={filters.category}
                    onChange={(event) =>
                        onChange({ category: event.target.value })
                    }
                >
                    <NativeSelectOption value="">All</NativeSelectOption>
                    {categories.map(({ id, name }) => (
                        <NativeSelectOption key={id} value={String(id)}>
                            {name}
                        </NativeSelectOption>
                    ))}
                    <NativeSelectOption value="none">
                        {UNCATEGORISED}
                    </NativeSelectOption>
                </NativeSelect>
            </Field>
            <Field>
                <FieldLabel htmlFor="filter-sort">Sort by</FieldLabel>
                <NativeSelect
                    id="filter-sort"
                    value={filters.sort}
                    onChange={(event) => onChange({ sort: event.target.value })}
                >
                    {sortOptions.map(({ value, label }) => (
                        <NativeSelectOption key={value} value={value}>
                            {label}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>
            </Field>
            <TextField
                id="filter-from"
                label="From"
                type="date"
                max={filters.to || undefined}
                value={filters.from}
                onChange={(event) => onChange({ from: event.target.value })}
            />
            <TextField
                id="filter-to"
                label="To"
                type="date"
                min={filters.from || undefined}
                value={filters.to}
                onChange={(event) => onChange({ to: event.target.value })}
            />
            <Button
                variant="ghost"
                className="max-lg:col-span-2"
                disabled={!Object.values(filters).some(Boolean)}
                onClick={() => onChange(NO_FILTERS)}
            >
                Clear
            </Button>
        </div>
    );
}

interface SearchFieldProps {
    value: string;
    onChange: (value: string) => void;
}

// Searches shortly after the last key press, not on every one
function SearchField({ value, onChange }: SearchFieldProps) {
    const [text, setText] = useState(value);
    const [lastValue, setLastValue] = useState(value);
    if (value !== lastValue) {
        setLastValue(value);
        if (!value) setText(""); // Cleared from outside
    }

    const search = useEffectEvent((text: string) => {
        if (text !== value) onChange(text);
    });
    useEffect(() => {
        const timer = setTimeout(() => search(text.trim()), 300);
        return () => clearTimeout(timer);
    }, [text]);

    return (
        <TextField
            id="filter-search"
            label="Search"
            type="search"
            placeholder="Search titles"
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
        />
    );
}

export default ExpenseFilters;
