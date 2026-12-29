# Expense Management System

A full-stack app for tracking personal expenses, with a monthly spending summary by category. It uses a Django REST Framework API, a React + TypeScript frontend and PostgreSQL.

## Features

- **Accounts** – sign up and log in with email. Weak passwords and duplicate emails are explained next to the field. Sessions use JWT and refresh automatically.
- **Private data** – each user can only see and change their own expenses.
- **Expense management** – add, edit and delete expenses with a title, category and amount. Deleting asks for confirmation.
- **Monthly overview** – total spent, number of expenses, top category and spending by category for the current month.
- **Light and dark themes** – follows your system setting, or choose one.
- **Works on phones** – the layout adapts to small screens.

**In progress:** Friends and Get Premium are placeholders for now. See [tasks.md](./tasks.md) for planned work.

## Screenshots

### Dashboard

![Dashboard with monthly overview and expenses](./docs/screenshots/dashboard.png)

### Dark theme

![Dashboard in the dark theme](./docs/screenshots/dashboard-dark.png)

### Add an expense

![Add expense form](./docs/screenshots/add-expense.png)

### Log in

![Log in page](./docs/screenshots/login.png)

### Sign up

![Sign up page](./docs/screenshots/signup.png)

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript 6, Vite 8, Redux Toolkit with RTK Query, React Router 8, Tailwind CSS 4, shadcn/ui, React Hook Form, Zod |
| Backend | Python 3.13, Django 5.2 LTS, Django REST Framework, Simple JWT, django-cors-headers, django-environ |
| Database | PostgreSQL 17, in Docker |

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

Open `http://localhost:5173`. The API runs at `http://localhost:8000`. Press `Ctrl+C` to stop both servers. PostgreSQL keeps running in the background on port 5435.

### Database commands

```bash
# Stop PostgreSQL and keep the data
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

All endpoints except register, login and token refresh need an `Authorization: Bearer <access token>` header.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/users/register/` | Create an account |
| POST | `/users/login/` | Log in and get tokens (send the email as `username`) |
| POST | `/users/token/refresh/` | Get a new access token |
| GET | `/api/categories/` | List categories |
| GET, POST | `/api/expenses/` | List or create expenses |
| PUT, PATCH | `/api/expenses/<id>/` | Update an expense |
| DELETE | `/api/expenses/delete/<id>/` | Delete an expense |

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
└── users/         User model and authentication
docs/screenshots/  README images
scripts/           Setup and start scripts
docker-compose.yml PostgreSQL for development
```
