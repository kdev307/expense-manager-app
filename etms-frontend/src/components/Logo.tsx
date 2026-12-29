function Logo() {
    return (
        <span className="flex items-center gap-2 font-semibold tracking-tight">
            <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
                <rect width="32" height="32" rx="8" className="fill-primary" />
                <path
                    d="M11 9h10M11 14h10M11 9h3.5a4.5 4.5 0 0 1 0 9H11l7 6"
                    className="fill-none stroke-primary-foreground"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            Expense Manager
        </span>
    );
}

export default Logo;
