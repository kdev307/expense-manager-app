import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Demo-pass-2468";

// A new account for each test keeps the tests independent
const newEmail = () => `user-${crypto.randomUUID()}@example.com`;

async function signUp(page: Page, email: string, password = PASSWORD) {
    await page.goto("/signup");
    await page.getByLabel("First Name").fill("Asha");
    await page.getByLabel("Last Name").fill("Rao");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByLabel("Confirm Password").fill(password);
    await page.getByRole("button", { name: "Register" }).click();
}

async function logIn(page: Page, email: string, password = PASSWORD) {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Login" }).click();
}

async function startLoggedIn(page: Page) {
    const email = newEmail();
    await signUp(page, email);
    await expect(page).toHaveURL(/\/login$/);
    await logIn(page, email);
    await expect(
        page.getByRole("heading", { name: "Expense Dashboard" })
    ).toBeVisible();
    return email;
}

async function addExpense(
    page: Page,
    title: string,
    amount: string,
    category: string
) {
    await page.getByRole("button", { name: "Add Expense" }).first().click();
    const form = page.locator("form");
    await expect(form.getByRole("option", { name: category })).toBeAttached();
    await form.getByLabel("Title").fill(title);
    await form.getByLabel("Category").selectOption({ label: category });
    await form.getByLabel("Amount").fill(amount);
    await form.getByRole("button", { name: "Add Expense" }).click();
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
        await expect(page.getByText("Login failed")).toBeVisible();
    });

    test("login survives a refresh and ends on logout", async ({ page }) => {
        const email = await startLoggedIn(page);
        await page.reload();
        await expect(
            page.getByRole("heading", { name: "Expense Dashboard" })
        ).toBeVisible();

        await page.getByRole("button", { name: "Open menu" }).click();
        await expect(page.getByText(email)).toBeVisible();
        await page.getByRole("button", { name: "Logout" }).click();
        await expect(page).toHaveURL(/\/login$/);
        await page.goto("/");
        await expect(page).toHaveURL(/\/login$/);
    });
});

test.describe("expenses", () => {
    test("add, edit and delete", async ({ page }) => {
        await startLoggedIn(page);
        await addExpense(page, "Team lunch", "850", "Food");
        await addExpense(page, "Metro card", "500", "Transport");
        await expect(page.getByText(/Total Expense: ₹\s?1,?350/)).toBeVisible();

        await page.getByRole("button", { name: "Edit Team lunch" }).click();
        const form = page.locator("form");
        await expect(form.getByLabel("Title")).toHaveValue("Team lunch");
        await expect(form.getByLabel("Amount")).toHaveValue("850");
        await form.getByLabel("Amount").fill("900.50");
        await form.getByRole("button", { name: "Update Expense" }).click();
        await expect(page.getByText(/Total Expense: ₹\s?1,?400\.5/)).toBeVisible();
        await expect(page.getByText(/failed/i)).toHaveCount(0);

        await page.getByRole("button", { name: "Delete Team lunch" }).click();
        await expect(page.getByText(/Total Expense: ₹\s?500/)).toBeVisible();
        await expect(
            page.getByRole("button", { name: "Edit Team lunch" })
        ).toHaveCount(0);
    });

    test("users do not see each other's expenses", async ({ page }) => {
        await startLoggedIn(page);
        await addExpense(page, "Private gift", "700", "Shopping");
        await page.getByRole("button", { name: "Open menu" }).click();
        await page.getByRole("button", { name: "Logout" }).click();
        await expect(page).toHaveURL(/\/login$/);

        await startLoggedIn(page);
        await expect(page.getByText("No expenses added yet.")).toBeVisible();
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
