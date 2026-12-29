import {
    Bus,
    CalendarDays,
    CircleQuestionMark,
    Clapperboard,
    HeartPulse,
    ReceiptText,
    ShoppingBag,
    Utensils,
    type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
    Food: Utensils,
    Entertainment: Clapperboard,
    Transport: Bus,
    Shopping: ShoppingBag,
    Bills: ReceiptText,
    Health: HeartPulse,
    Event: CalendarDays,
};

function CategoryIcon({ name }: { name: string }) {
    const Icon = icons[name] ?? CircleQuestionMark;
    return (
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
            <Icon className="size-5" aria-hidden />
        </span>
    );
}

export default CategoryIcon;
