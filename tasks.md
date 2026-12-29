# Tasks

What is done, what is broken and what comes next. Tick items off as they are finished.

## Done

- [x] Sign up and log in with JWT authentication
- [x] Dashboard available only after logging in
- [x] Add, edit and delete expenses
- [x] Expense categories with icons
- [x] Monthly total and per-category summary
- [x] Side menu with profile details and logout
- [x] Manage Friends route (placeholder page only)
- [x] README with features, screenshots, setup and API
- [x] Setup script, and a script that starts both servers
- [x] Pinned `requirements.txt` and `.env.example` files

### Fixed bugs

- [x] Production build and lint pass (26 type errors and 24 lint errors)
- [x] Editing an expense updates the screen and no longer shows a false error
- [x] Users stay logged in after a page refresh, until the session expires
- [x] Passwords and tokens are no longer logged in the browser or on the server
- [x] Weak passwords are rejected, and the sign-up page says why
- [x] Signing up goes to the login page
- [x] No more `setImmediate` console error when saving an expense

## Bugs

### Medium

- [ ] **Registering an existing email returns a 500 error** instead of a clear message.
- [ ] **`User` model and migrations do not match.** `makemigrations` would remove the unique rule on email. Add `unique=True` to the model instead.
- [ ] **`GET /users/profile/` returns a 500 error.** The view defines `get_user` instead of `get_object`, and the serializer lists a `token` field that the model does not have.
- [ ] **Negative amounts are accepted** when creating an expense.
- [ ] **Sessions end after 60 minutes.** The frontend never uses the refresh token.

### Low

- [ ] `CORS_ALLOW_ALL_ORIGIN` in `settings.py` is misspelled, so it does nothing. Remove it and keep the allowed origins list.

## To do

### Features

- [ ] Build the Manage Friends page and its API
- [ ] Build the Get Premium flow and decide what premium includes
- [ ] Let users choose the expense date (it is always set to today)
- [ ] Search, filter and sort expenses, with pagination
- [ ] Charts and month-by-month history
- [ ] Add default categories through a migration, and register the models in Django admin

### Professional revamp

Proposed direction. Confirm the choices before starting.

**Frontend UI**

- [ ] Define a design system: colours, type, spacing and dark mode
- [ ] Redesign login, signup, dashboard and side menu
- [ ] Make the layout responsive (the expense grid is fixed at four columns)
- [ ] Improve accessibility: linked labels, real buttons for icons and keyboard support
- [ ] Add proper loading, empty and error states, toasts and a delete confirmation

**Frontend stack**

- [ ] Use shadcn/ui with Tailwind CSS for components
- [ ] Use TanStack Query for API data in place of the hand-written Redux actions and reducers
- [ ] Use React Hook Form with Zod for forms (React Hook Form and Yup are installed but unused)
- [ ] Use Recharts for charts
- [ ] Update dependencies (`npm audit` reports 28 vulnerabilities, 3 of them critical)

**Backend and tooling**

- [ ] Generate API docs with drf-spectacular
- [ ] Add tests: pytest for the API, Vitest for components and Playwright for main flows (only registration and login have API tests today)
- [ ] Add Docker Compose for the app and PostgreSQL
- [ ] Add GitHub Actions for lint, type check, tests and build
- [ ] Store tokens in httpOnly cookies instead of `localStorage`
- [ ] Deploy, with production settings

### Suggested order

1. Fix the remaining bugs.
2. Add tests and CI, so the revamp is safe to make.
3. Move to the new frontend stack, one page at a time, with the new design.
4. Build the new features.
