import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Demo-pass-2468";

// A new account for each test keeps the tests independent
const newEmail = () => `user-${crypto.randomUUID()}@example.com`;

async function signUp(page: Page, email: string, password = PASSWORD) {
    await page.goto("/signup");
    await page.getByLabel("First name").fill("Asha");
    await page.getByLabel("Last name").fill("Rao");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByLabel("Confirm password").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();
}

async function logIn(page: Page, email: string, password = PASSWORD) {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Log in" }).click();
}

async function startLoggedIn(page: Page) {
    const email = newEmail();
    await signUp(page, email);
    await expect(page).toHaveURL(/\/login$/);
    await logIn(page, email);
    await expect(
        page.getByRole("heading", { name: "Dashboard" })
    ).toBeVisible();
    return email;
}

async function addExpense(
    page: Page,
    title: string,
    amount: string,
    category: string,
    date?: string // Today when left out
) {
    await page.getByRole("button", { name: "Add expense" }).click();
    const form = page.getByRole("dialog");
    await expect(form.getByRole("option", { name: category })).toBeAttached();
    await form.getByLabel("Title").fill(title);
    await form.getByLabel("Category").selectOption({ label: category });
    await form.getByLabel("Amount").fill(amount);
    if (date) await form.getByLabel("Date").fill(date);
    await form.getByRole("button", { name: "Add expense" }).click();
    await expect(form).toBeHidden();
    await expect(
        page.getByRole("button", { name: `Edit ${title}` })
    ).toBeVisible();
}

test.describe("accounts", () => {
    test("visitors are sent to login", async ({ page }) => {
        await page.goto("/");
        await expect(page).toHaveURL(/\/login$/);
    });

    test("a weak password is rejected with a reason", async ({ page }) => {
        await signUp(page, newEmail(), "1");
        await expect(page.getByText(/password is too short/i)).toBeVisible();
    });

    test("an email can only be registered once", async ({ page }) => {
        const email = newEmail();
        await signUp(page, email);
        await expect(page).toHaveURL(/\/login$/);
        await signUp(page, email);
        await expect(
            page.getByText("An account with this email already exists.")
        ).toBeVisible();
    });

    test("a wrong password shows an error", async ({ page }) => {
        await page.goto("/login");
        await logIn(page, newEmail(), "wrong");
        await expect(page.getByText("Wrong email or password.")).toBeVisible();
    });

    test("login survives a refresh and ends on logout", async ({ page }) => {
        const email = await startLoggedIn(page);
        await page.reload();
        await expect(
            page.getByRole("heading", { name: "Dashboard" })
        ).toBeVisible();

        await page.getByRole("button", { name: "Account menu" }).click();
        await expect(page.getByText(email)).toBeVisible();
        await page.getByRole("menuitem", { name: "Log out" }).click();
        await expect(page).toHaveURL(/\/login$/);
        await page.goto("/");
        await expect(page).toHaveURL(/\/login$/);
    });
});

test.describe("expenses", () => {
    test("add, edit and delete", async ({ page }) => {
        await startLoggedIn(page);
        const total = page.getByRole("group", { name: "Spent this month" });
        await addExpense(page, "Team lunch", "850", "Food");
        await addExpense(page, "Metro card", "500", "Transport");
        await expect(total).toContainText("₹1,350.00");

        await page.getByRole("button", { name: "Edit Team lunch" }).click();
        const form = page.getByRole("dialog");
        await expect(form.getByLabel("Title")).toHaveValue("Team lunch");
        await expect(form.getByLabel("Amount")).toHaveValue("850");
        await form.getByLabel("Amount").fill("900.50");
        await form.getByRole("button", { name: "Save changes" }).click();
        await expect(total).toContainText("₹1,400.50");
        await expect(page.getByText(/failed/i)).toHaveCount(0);

        // Cancelling keeps the expense
        await page.getByRole("button", { name: "Delete Team lunch" }).click();
        await page.getByRole("button", { name: "Cancel" }).click();
        await expect(page.getByRole("alertdialog")).toBeHidden();
        await expect(total).toContainText("₹1,400.50");

        await page.getByRole("button", { name: "Delete Team lunch" }).click();
        await page.getByRole("button", { name: "Delete", exact: true }).click();
        await expect(total).toContainText("₹500.00");
        await expect(
            page.getByRole("button", { name: "Edit Team lunch" })
        ).toHaveCount(0);
    });

    test("invalid expenses are explained and not saved", async ({ page }) => {
        await startLoggedIn(page);
        await page.getByRole("button", { name: "Add expense" }).click();
        const form = page.getByRole("dialog");
        await form.getByRole("button", { name: "Add expense" }).click();
        await expect(form.getByText("Enter a title.")).toBeVisible();
        await expect(form.getByText("Choose a category.")).toBeVisible();
        for (const amount of ["-5", "0", "1.234", "abc"]) {
            await form.getByLabel("Amount").fill(amount);
            await expect(
                form.getByText(/^(Enter an amount|The amount must)/)
            ).toBeVisible();
        }
        await page.keyboard.press("Escape");
        await expect(form).toBeHidden();
        await expect(page.getByText("No expenses yet")).toBeVisible();
    });

    test("the dashboard fits a phone screen", async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 640 });
        await startLoggedIn(page);
        await addExpense(
            page,
            "A rather long title that has to be shortened",
            "12345678.90",
            "Entertainment"
        );
        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(overflow).toBeLessThanOrEqual(0);
    });

    test("users do not see each other's expenses", async ({ page }) => {
        await startLoggedIn(page);
        await addExpense(page, "Private gift", "700", "Shopping");
        await page.getByRole("button", { name: "Account menu" }).click();
        await page.getByRole("menuitem", { name: "Log out" }).click();
        await expect(page).toHaveURL(/\/login$/);

        await startLoggedIn(page);
        await expect(page.getByText("No expenses yet")).toBeVisible();
        await expect(page.getByText("Private gift")).toHaveCount(0);
    });
});

test.describe("sessions", () => {
    // Replaces a token with one the server rejects, as it does expired ones
    const breakToken = (page: Page, tokens: ("access" | "refresh")[]) =>
        page.evaluate((names) => {
            const session = JSON.parse(localStorage.getItem("session")!);
            for (const name of names) {
                const parts = session[name].split(".");
                session[name] = `${parts[0]}.${parts[1]}.invalid`;
            }
            localStorage.setItem("session", JSON.stringify(session));
        }, tokens);

    test("an expired access token is refreshed unnoticed", async ({ page }) => {
        await startLoggedIn(page);
        await addExpense(page, "Tea", "20", "Food");
        await breakToken(page, ["access"]);

        let refreshes = 0;
        page.on("request", (request) => {
            if (
                request.url().endsWith("/users/token/refresh/") &&
                request.method() === "POST"
            )
                refreshes++;
        });
        await page.reload();
        await expect(
            page.getByRole("button", { name: "Edit Tea" })
        ).toBeVisible();
        expect(refreshes).toBe(1);

        // The new token was saved, so the next visit needs no refresh
        await page.reload();
        await expect(
            page.getByRole("button", { name: "Edit Tea" })
        ).toBeVisible();
        expect(refreshes).toBe(1);
    });

    test("a session that cannot be refreshed ends", async ({ page }) => {
        await startLoggedIn(page);
        await breakToken(page, ["access", "refresh"]);
        await page.reload();
        await expect(page).toHaveURL(/\/login$/);
    });
});

test("charts follow the expenses", async ({ page }) => {
    await startLoggedIn(page);
    await expect(page.getByRole("region", { name: "Trends" })).toHaveCount(0);
    await addExpense(page, "Tea", "20", "Food");
    await addExpense(page, "Bus", "30", "Transport");

    const trends = page.getByRole("region", { name: "Trends" });
    await trends.getByText("View as table").last().click();
    await expect(
        trends.getByRole("table", { name: "Last 6 months" })
    ).toContainText("₹50.00");
    await expect(trends.locator(".recharts-bar-rectangle path")).toHaveCount(1);
});

test("long lists are shown in parts", async ({ page }) => {
    await startLoggedIn(page);
    for (let i = 1; i <= 11; i++) {
        await addExpense(page, `Item ${i} of 11`, "10", "Food");
    }
    const first = page.getByRole("button", { name: "Edit Item 1 of 11" });
    await expect(first).toHaveCount(0);
    await page.getByRole("button", { name: "Show more (1 left)" }).click();
    await expect(first).toBeVisible();
});

test.describe("Google sign-in", () => {
    // Stands in for Google and for the token check, which need a real account.
    // API tests cover the check itself.
    async function fakeGoogle(page: Page, email: string) {
        await page.route("https://accounts.google.com/gsi/client", (route) =>
            route.fulfill({
                contentType: "text/javascript",
                body: `let callback;
                    window.google = { accounts: { id: {
                        initialize: (options) => { callback = options.callback; },
                        renderButton: (parent) => {
                            const button = document.createElement("button");
                            button.textContent = "Continue with Google";
                            button.onclick = () => callback({ credential: "token" });
                            parent.append(button);
                        },
                    } } };`,
            })
        );
        await page.route("**/users/google/", async (route) => {
            const headers = {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "*",
            };
            const request = route.request();
            if (request.method() !== "POST") {
                return route.fulfill({ headers, json: { client_id: "test" } });
            }
            const { password } = request.postDataJSON();
            if (!password) {
                return route.fulfill({ status: 409, headers, json: {} });
            }
            const response = await page.request.post(
                request.url().replace("google", "login"),
                { data: { username: email, password } }
            );
            return response.ok()
                ? route.fulfill({ headers, json: await response.json() })
                : route.fulfill({ status: 400, headers, json: {} });
        });
    }

    test("is hidden until it is set up", async ({ page }) => {
        const config = page.waitForResponse("**/users/google/");
        await page.goto("/login");
        expect(await (await config).json()).toEqual({ client_id: null });
        await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
        await expect(page.getByText("or", { exact: true })).toHaveCount(0);
    });

    test("connects an existing account with its password", async ({ page }) => {
        const email = newEmail();
        await fakeGoogle(page, email);
        await signUp(page, email);
        await expect(page).toHaveURL(/\/login$/);

        await page.getByRole("button", { name: "Continue with Google" }).click();
        const dialog = page.getByRole("dialog");
        await dialog.getByLabel("Account password").fill("wrong");
        await dialog.getByRole("button", { name: "Connect" }).click();
        await expect(dialog.getByText("Wrong password.")).toBeVisible();
        await dialog.getByLabel("Account password").fill(PASSWORD);
        await dialog.getByRole("button", { name: "Connect" }).click();
        await expect(
            page.getByRole("heading", { name: "Dashboard" })
        ).toBeVisible();
    });
});

test("the pie chart shows each category's share", async ({ page }) => {
    await startLoggedIn(page);
    await addExpense(page, "Tea", "75", "Food");
    await addExpense(page, "Bus", "25", "Transport");
    const pie = page.getByRole("img", { name: /pie chart/i });
    await page.mouse.move(0, 0);
    await expect(pie).toContainText("Total spent₹100");
    await page
        .getByRole("list", { name: "Categories" })
        .getByRole("listitem")
        .first()
        .hover();
    await expect(pie).toContainText("Food₹7575%");
    await expect(
        page.getByRole("list", { name: "Categories" }).getByRole("listitem")
    ).toHaveText(["Food75%₹75.00", "Transport25%₹25.00"]);
});

test("expenses can be dated and found by month", async ({ page }) => {
    const lastYear = new Date().getFullYear() - 1;
    await startLoggedIn(page);
    await expect(
        page.getByRole("button", { name: "Next month" })
    ).toBeDisabled();

    // Saving opens the month of the expense
    await addExpense(page, "Old tea", "100", "Food", `${lastYear}-01-31`);
    await expect(
        page.getByRole("group", { name: "Spent in January" })
    ).toContainText("₹100.00");
    await addExpense(page, "Old bus", "150", "Food", `${lastYear}-02-28`);
    await addExpense(page, "Old book", "50", "Food", `${lastYear}-02-01`);
    await expect(
        page.getByRole("group", { name: "Spent in February" })
    ).toContainText("₹200.00");
    await expect(page.getByText("₹100 more than in January")).toBeVisible();

    // Changing the date moves it
    await page.getByRole("button", { name: "Edit Old book" }).click();
    const form = page.getByRole("dialog");
    await expect(form.getByLabel("Date")).toHaveValue(`${lastYear}-02-01`);
    await form.getByLabel("Date").fill(`${lastYear}-01-15`);
    await form.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("button", { name: /^Edit Old/ })).toHaveCount(2);
    await expect(
        page.getByRole("group", { name: "Spent in January" })
    ).toContainText("₹150.00");
    await expect(
        page.getByRole("button", { name: "Previous month" })
    ).toBeDisabled();

    await page
        .getByRole("combobox", { name: "Month" })
        .selectOption("February");
    await expect(
        page.getByRole("button", { name: "Edit Old bus" })
    ).toBeVisible();
    await page.getByLabel("Year").selectOption(String(lastYear + 1));
    await expect(page.getByText(/^No expenses in/)).toBeVisible();
});

test.describe("early morning in India", () => {
    test.use({ timezoneId: "Asia/Kolkata" });

    test("new expenses get the local date", async ({ page }) => {
        await startLoggedIn(page);
        // 1 am in India, when it is still the day before in UTC
        await page.clock.setFixedTime(new Date("2026-03-10T19:30:00Z"));
        await page.getByRole("button", { name: "Add expense" }).click();
        const date = page.getByRole("dialog").getByLabel("Date");
        await expect(date).toHaveValue("2026-03-11");
        await date.fill("2026-03-12");
        await page
            .getByRole("dialog")
            .getByRole("button", { name: "Add expense" })
            .click();
        await expect(
            page.getByText("The date cannot be in the future.")
        ).toBeVisible();
    });
});

test.describe("profile", () => {
    async function openProfile(page: Page) {
        await page.getByRole("button", { name: "Account menu" }).click();
        await page.getByRole("menuitem", { name: "Profile" }).click();
        await expect(
            page.getByRole("heading", { name: "Profile" })
        ).toBeVisible();
    }

    test("name and email can be changed", async ({ page }) => {
        await startLoggedIn(page);
        await openProfile(page);
        const form = page.getByRole("form", { name: "Personal details" });
        const save = form.getByRole("button", { name: "Save changes" });
        await expect(save).toBeDisabled();

        const email = newEmail();
        await form.getByLabel("First name").fill("Meera");
        await form.getByLabel("Email", { exact: true }).fill(email);
        await form.getByLabel(/^Current password/).fill("wrong");
        await save.click();
        await expect(form.getByText("Wrong password.")).toBeVisible();
        await form.getByLabel(/^Current password/).fill(PASSWORD);
        await save.click();
        await expect(page.getByText("Profile saved.")).toBeVisible();

        // Still there after a reload, in the menu as well
        await page.reload();
        await expect(form.getByLabel("First name")).toHaveValue("Meera");
        await page.getByRole("button", { name: "Account menu" }).click();
        await expect(page.getByText("Meera Rao")).toBeVisible();
        await page.getByRole("menuitem", { name: "Log out" }).click();
        await logIn(page, email);
        await expect(page.getByText("Hello Meera")).toBeVisible();
    });

    test("a new password ends other sessions but not this one", async ({
        page,
        browser,
    }) => {
        const email = await startLoggedIn(page);
        const other = await (await browser.newContext()).newPage();
        await other.goto(new URL("/login", page.url()).href);
        await logIn(other, email);
        await expect(other.getByText("No expenses yet")).toBeVisible();

        await openProfile(page);
        const form = page.getByRole("form", { name: "Password" });
        await form.getByLabel("Current password").fill(PASSWORD);
        await form.getByLabel("New password", { exact: true }).fill("Other-pass-1357");
        await form.getByLabel("Confirm new password").fill("Other-pass-1357");
        await form.getByRole("button", { name: "Change password" }).click();
        await expect(page.getByText("Password saved.")).toBeVisible();

        await page.reload();
        await expect(form).toBeVisible();
        await other.reload();
        await expect(other).toHaveURL(/\/login$/);
        await other.context().close();
    });
});
