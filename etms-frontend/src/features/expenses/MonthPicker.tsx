import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";
import { monthName } from "./format";

interface MonthPickerProps {
    // All three are the first day of a month
    month: Date;
    earliest: Date;
    latest: Date;
    onChange: (month: Date) => void;
}

function MonthPicker({ month, earliest, latest, onChange }: MonthPickerProps) {
    const year = month.getFullYear();
    const firstYear = earliest.getFullYear();
    const years = Array.from(
        { length: latest.getFullYear() - firstYear + 1 },
        (_, index) => latest.getFullYear() - index
    );

    // Changing the year can lead outside the range, so use the nearest month
    const select = (year: number, monthIndex: number) => {
        const chosen = new Date(year, monthIndex, 1);
        onChange(
            chosen < earliest ? earliest : chosen > latest ? latest : chosen
        );
    };

    return (
        <div role="group" aria-label="Month" className="flex gap-1">
            <Button
                variant="outline"
                size="icon"
                aria-label="Previous month"
                disabled={month <= earliest}
                onClick={() => select(year, month.getMonth() - 1)}
            >
                <ChevronLeft />
            </Button>
            <NativeSelect
                aria-label="Month"
                value={month.getMonth()}
                onChange={(event) => select(year, Number(event.target.value))}
            >
                {Array.from({ length: 12 }, (_, index) => {
                    const option = new Date(year, index, 1);
                    return (
                        <NativeSelectOption
                            key={index}
                            value={index}
                            disabled={option < earliest || option > latest}
                        >
                            {monthName(option)}
                        </NativeSelectOption>
                    );
                })}
            </NativeSelect>
            <NativeSelect
                aria-label="Year"
                value={year}
                onChange={(event) =>
                    select(Number(event.target.value), month.getMonth())
                }
            >
                {years.map((year) => (
                    <NativeSelectOption key={year} value={year}>
                        {year}
                    </NativeSelectOption>
                ))}
            </NativeSelect>
            <Button
                variant="outline"
                size="icon"
                aria-label="Next month"
                disabled={month >= latest}
                onClick={() => select(year, month.getMonth() + 1)}
            >
                <ChevronRight />
            </Button>
        </div>
    );
}

export default MonthPicker;
