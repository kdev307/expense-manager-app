# Tasks

What is done, what is broken and what comes next. Tick items off as they are finished.

## Done

- [x] Sign up and log in with JWT authentication
- [x] Dashboard available only after logging in
- [x] Add, edit and delete expenses
- [x] Expense categories with icons
- [x] Monthly total and per-category summary
- [x] Account menu with profile details and logout
- [x] Manage Friends route (placeholder page only)
- [x] README with features, screenshots, setup and API
- [x] Setup script, and a script that starts both servers
- [x] Locked dependencies and `.env.example` files
- [x] Backend on Python 3.13 and Django 5.2 LTS, managed with uv
- [x] PostgreSQL 17 in Docker
- [x] Frontend on React 19, Vite 8, TypeScript 6 and React Router 8, with no known vulnerabilities
- [x] Redux Toolkit and RTK Query, organised by feature
- [x] Redesigned UI with shadcn/ui, light and dark themes, and a phone layout
- [x] Validated forms with React Hook Form and Zod
- [x] Loading, empty and error states, toasts and a delete confirmation
- [x] API tests, and browser tests for the main flows
- [x] Default categories are created by a migration
- [x] Optional Google sign-in
- [x] Black, white and gray theme
- [x] Charts for this month against last month, and for the last 6 months
- [x] Pie chart of spending by category
- [x] Month and year picker for looking back at earlier spending
- [x] Automatic login during development
- [x] Profile page to change the name, email and password
- [x] Admin panel with an overview, and lists of users, expenses and categories
- [x] Command that adds sample data

### Fixed bugs

- [x] Production build and lint pass (26 type errors and 24 lint errors)
- [x] Editing an expense updates the screen and no longer shows a false error
- [x] Users stay logged in after a page refresh, until the session expires
- [x] Passwords and tokens are no longer logged in the browser or on the server
- [x] Weak passwords are rejected, and the sign-up page says why
- [x] Signing up goes to the login page
- [x] No more `setImmediate` console error when saving an expense
- [x] Registering an existing email shows a clear message instead of a 500 error
- [x] The `User` model matches its migrations, and emails stay unique
- [x] `GET /users/profile/` works
- [x] Amounts must be greater than zero
- [x] CORS settings cleaned up
- [x] Sessions refresh automatically instead of ending after 60 minutes
- [x] The Logout button can be reached on short screens

## Bugs

- [ ] **Expense dates use UTC.** In India, an expense added before 5:30 am is saved with the previous day's date.
- [ ] **Very long emails fail at sign-up.** Emails over 150 characters pass validation but do not fit in the username.

## To do

### Features

- [ ] Build the Manage Friends page and its API
- [ ] Build the Get Premium flow and decide what premium includes
- [ ] Let users choose the expense date (it is always set to today)
- [ ] Search, filter and sort expenses, with pagination

### Professional revamp

**Backend and tooling**

- [ ] Generate API docs with drf-spectacular
- [ ] Add frontend unit tests with Vitest (API and browser tests already exist)
- [ ] Load pages on demand to make the first download smaller
- [ ] Run the app itself in Docker (PostgreSQL already does)
- [ ] Add GitHub Actions for lint, type check, tests and build
- [ ] Store tokens in httpOnly cookies instead of `localStorage`
- [ ] Deploy, with production settings

### Suggested order

1. Add GitHub Actions, so every push is checked.
2. Let users choose the expense date, which also fixes the date bug.
3. Add search.
4. Decide how Friends and Premium should work, then build them.
