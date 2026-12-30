# Expense Management System

A full-stack app for tracking personal expenses, with a monthly spending summary by category. It uses a Django REST Framework API, a React + TypeScript frontend and PostgreSQL.

## Features

- **Accounts** – sign up and log in with email. Weak passwords and duplicate emails are explained next to the field. Sessions use JWT and refresh automatically.
- **Continue with Google** – optional, and shown only after you [set it up](#google-sign-in-optional).
- **Private data** – each user can only see and change their own expenses.
- **Expense management** – add, edit and delete expenses with a title, category, amount and date. Deleting asks for confirmation.
- **Monthly overview** – total spent, number of expenses, top category and spending by category for any month. Pick the month and year at the top of the dashboard.
- **Search and filters** – find expenses by title, category or dates, sort them, and see the total of what matches.
- **Charts** – a pie of this month's spending by category, this month against last month, day by day, and totals for the last 6 months. The figures can also be read as text.
- **Profile** – change your name, email or password. A new password logs out your other devices.
- **Premium** – a demo upgrade without payment, which adds:
  - a monthly expense report by email, for you and for people you choose
  - sharing your account, or managing someone else's, such as your child's. The other person must accept first, and either can stop it
  - exporting expenses as CSV
- **Admin panel** – an overview, and searchable lists of users, expenses and categories.
- **Light and dark themes** – black, white and gray. Choose one, or follow your system setting.
- **Works on phones** – the layout adapts to small screens.

**In progress:** Friends is a placeholder for now. See [tasks.md](./tasks.md) for planned work.

## Screenshots

### Dashboard

![Dashboard with monthly overview and expenses](./docs/screenshots/dashboard.png)

### Dark theme

![Dashboard in the dark theme](./docs/screenshots/dashboard-dark.png)

### Expenses

![Expenses page with search, filters and sorting](./docs/screenshots/expenses.png)

### Add an expense

![Add expense form](./docs/screenshots/add-expense.png)

### Profile

![Profile page with personal details and password](./docs/screenshots/profile.png)

### Premium

![Premium page comparing it with the free plan](./docs/screenshots/premium.png)

### Sharing

![Sharing page with reports, invitations and followed accounts](./docs/screenshots/sharing.png)

### Admin panel

![Admin overview with totals and recent expenses](./docs/screenshots/admin.png)

### Log in

![Log in page](./docs/screenshots/login.png)

### Sign up

![Sign up page](./docs/screenshots/signup.png)

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript 6, Vite 8, Redux Toolkit with RTK Query, React Router 8, Tailwind CSS 4, shadcn/ui, Recharts, React Hook Form, Zod |
| Backend | Python 3.13, Django 5.2 LTS, Django REST Framework, Simple JWT, django-filter, drf-spectacular, Django Unfold, google-auth, django-cors-headers, django-environ |
| Database | PostgreSQL 17, in Docker |
| Email | Mailpit for development, SendGrid when deployed |

## Getting started

You need [uv](https://docs.astral.sh/uv/getting-started/installation/), Node.js 22.22+ and [Docker](https://docs.docker.com/get-docker/). uv installs the right Python version for you, and PostgreSQL runs in Docker. The scripts work on Linux and macOS, or on Windows through WSL.

Set up the project once:

```bash
./scripts/setup.sh
```

It installs all packages, creates the `.env` files with a new secret key and database password, starts PostgreSQL and prepares the database. It is safe to run again: your settings and data are kept.

Then start the app:

```bash
./scripts/start.sh
```

Open `http://localhost:5173`. The API runs at `http://localhost:8000`. Press `Ctrl+C` to stop both servers. PostgreSQL (port 5435) and Mailpit (ports 1026 and 8026) keep running in the background.

### Sample data

```bash
cd etmsBackend
uv run manage.py seed_demo
```

This creates `demo@example.com` with the password `Demo-pass-2468` and 8 months of expenses. It only works when `DJANGO_DEBUG` is `True`.

- `--months 12` changes how many months are added.
- `--email you@example.com` fills an existing account instead.
- `--replace` deletes all of that account's expenses first. Without it, an account that already has expenses is left alone.

To skip the login page while developing, add the account to `etms-frontend/.env`:

```bash
VITE_DEV_LOGIN_EMAIL=demo@example.com
VITE_DEV_LOGIN_PASSWORD=Demo-pass-2468
```

You are then logged in automatically. After you log out, the form stays filled in, so you can use another account. Reload the page to be logged in automatically again. Production builds ignore these settings.

### Admin panel

Create an admin account, then log in at `http://localhost:8000/admin/` with its username:

```bash
cd etmsBackend
uv run manage.py createsuperuser
```

Use your email as the username too, so that the account also works in the app.

### Emails and monthly reports

During development, Mailpit catches every email. Nothing reaches real inboxes. Read them at `http://localhost:8026`.

Reports go out when this command runs. Schedule it once a day: it covers last month, sends each report only once, and retries any that failed.

```bash
cd etmsBackend
uv run manage.py send_monthly_reports
```

To send real emails from a deployed app, verify a sender in [SendGrid](https://app.sendgrid.com/settings/sender_auth), create an API key that can send mail, and set:

```bash
DJANGO_EMAIL_HOST=smtp.sendgrid.net
DJANGO_EMAIL_PORT=587
DJANGO_EMAIL_USE_TLS=True
DJANGO_EMAIL_USER=apikey # This exact word
DJANGO_EMAIL_PASSWORD=your-sendgrid-api-key
DJANGO_EMAIL_FROM=Expense Manager <verified-sender@your-domain.com>
DJANGO_FRONTEND_URL=https://your-domain.com # Used in email links
```

The free upgrade to premium only works when `DJANGO_DEBUG` is `True`. To allow it elsewhere, set `DJANGO_DEMO_PREMIUM=True`.

### Google sign-in (optional)

1. In the [Google Cloud console](https://console.cloud.google.com/auth/clients), create an OAuth client of type **Web application**. A new project asks you to fill in the consent screen first.
2. Under **Authorized JavaScript origins**, add `http://localhost` and `http://localhost:5173`. No redirect URI or client secret is needed.
3. Put the client ID in `etmsBackend/.env` and restart the app:

```bash
DJANGO_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

If the email already has an account, its password is asked for once to connect the two.

### Database commands

```bash
# Stop PostgreSQL and Mailpit, and keep the data
docker compose --env-file etmsBackend/.env down

# Resetting the database: deletes all data, then creates it again
docker compose --env-file etmsBackend/.env down --volumes
./scripts/setup.sh
```

### Running tests

```bash
# API tests
cd etmsBackend && uv run manage.py test

# Browser tests, which use Google Chrome and a separate SQLite database
cd etms-frontend && npm run test:e2e
```

## API

Interactive docs are at `http://localhost:8000/api/docs/`, and the OpenAPI schema is at `/api/schema/`. Outside development, only admins can open them.

All endpoints except register, login, Google, token refresh and invitations need an `Authorization: Bearer <access token>` header.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/users/register/` | Create an account |
| POST | `/users/login/` | Log in and get tokens (send the email as `username`) |
| GET | `/users/google/` | Get the Google client ID, or `null` when it is not set up |
| POST | `/users/google/` | Log in with a Google `credential` |
| POST | `/users/token/refresh/` | Get a new access token |
| GET, PATCH | `/users/profile/` | View or change your name and email. A new email needs `current_password` |
| POST | `/users/password/` | Change your password and get new tokens |
| GET | `/api/categories/` | List categories |
| GET, POST | `/api/expenses/` | List or create expenses. The list accepts `search`, `category`, `date_from`, `date_to`, `ordering`, `page` and `page_size` |
| GET | `/api/expenses/export/` | Matching expenses as CSV. Needs premium |
| POST, DELETE | `/users/premium/` | Switch premium on or off |
| GET, POST | `/api/connections/` | List connections, or invite someone. Inviting needs premium |
| DELETE | `/api/connections/<id>/` | End a connection |
| GET, POST, DELETE | `/api/invitations/<token>/` | See, accept or decline an invitation from an email |
| POST | `/api/reports/send/` | Email yourself the report of a `month`. Needs premium |
| GET | `/api/expenses/summary/` | Totals for a `month`, such as `2026-12`, with the daily totals behind the charts |
| PUT, PATCH | `/api/expenses/<id>/` | Update an expense |
| DELETE | `/api/expenses/delete/<id>/` | Delete an expense |

The expense endpoints also accept `account`, the ID of an account shared with you.

## Project structure

```text
etms-frontend/     React app
├── e2e/           Browser tests
└── src/
    ├── app/       Store and API setup
    ├── features/  Auth, expenses, categories and friends
    └── components/ Shared components, with shadcn/ui in ui/
etmsBackend/       Django project
├── expenses/      Expense and category API
├── sharing/       Connections, invitations and monthly reports
└── users/         User model, authentication and premium
docs/screenshots/  README images
scripts/           Setup and start scripts
docker-compose.yml PostgreSQL and Mailpit for development
```
