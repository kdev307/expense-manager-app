import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const next = resolvedTheme === "dark" ? "light" : "dark";

    return (
        <Button
            variant="ghost"
            size="icon"
            aria-label={`Switch to ${next} theme`}
            onClick={() => setTheme(next)}
        >
            {next === "dark" ? <Moon /> : <Sun />}
        </Button>
    );
}

export default ThemeToggle;
