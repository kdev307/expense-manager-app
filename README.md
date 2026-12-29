# Expense Management System

A full-stack app for tracking personal expenses, with a monthly spending summary by category. It uses a Django REST Framework API, a React + TypeScript frontend and PostgreSQL.

## Features

- **Accounts** – sign up with name, email and password, then log in with email. The API is secured with JWT access and refresh tokens.
- **Private data** – the dashboard is only available after logging in, and each user can only see and change their own expenses.
- **Expense management** – add, edit and delete expenses with a title, category and amount. The date is recorded automatically.
- **Monthly summary** – total spending for the current month, with a per-category breakdown sorted from highest to lowest.
- **Expense cards** – each expense is shown with its category icon, date, title and amount (₹).
- **Side menu** – profile details, a badge for admin and premium users, and logout.

**In progress:** Manage Friends and Get Premium appear in the side menu but are placeholders for now. See [tasks.md](./tasks.md) for known bugs and planned work.

## Screenshots

### Dashboard

![Dashboard with monthly summary and expense cards](./docs/screenshots/dashboard.png)

### Add an expense

![Add expense form](./docs/screenshots/add-expense.png)

### Edit an expense

![Edit expense form](./docs/screenshots/edit-expense.png)

### Side menu

![Side menu with profile and logout](./docs/screenshots/side-menu.png)

### Log in

![Log in page](./docs/screenshots/login.png)

### Sign up

![Sign up page](./docs/screenshots/signup.png)

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Redux + Redux Thunk, React Router, Tailwind CSS, MUI Icons, Axios |
| Backend | Django 5.1, Django REST Framework, Simple JWT, django-cors-headers, django-environ |
| Database | PostgreSQL |

## Getting started

You need Python 3.10+, Node.js 20+ and a running PostgreSQL server. The scripts work on Linux and macOS, or on Windows through WSL.

Set up the project once:

```bash
./scripts/setup.sh
```

It installs the backend and frontend packages, asks for your PostgreSQL details, creates the `.env` files, and prepares the database with its tables and expense categories. It is safe to run again: your settings and data are kept.

Then start both servers:

```bash
./scripts/start.sh
```

Open `http://localhost:5173`. The API runs at `http://localhost:8000`. Press `Ctrl+C` to stop both.

### Manual setup

Use these steps if you would rather not use the scripts. Create an empty PostgreSQL database first.

#### Backend

```bash
python3 -m venv env
source env/bin/activate
cd etmsBackend
pip install -r requirements.txt
```

Create `etmsBackend/.env`:

```env
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=True
DJANGO_DB_NAME=your_database
DJANGO_DB_USER=your_user
DJANGO_DB_PASSWORD=your_password
DJANGO_DB_HOST=localhost
DJANGO_DB_PORT=5432
```

Create the tables, add the expense categories and start the server:

```bash
python manage.py migrate
python manage.py shell -c "from expenses.models import Category; [Category.objects.get_or_create(name=n) for n in ['Food', 'Entertainment', 'Transport', 'Shopping', 'Bills', 'Health', 'Event']]"
python manage.py runserver
```

The API runs at `http://localhost:8000`.

#### Frontend

Create `etms-frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Then, in a second terminal:

```bash
cd etms-frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The backend only allows requests from this address.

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
etmsBackend/       Django project
├── expenses/      Expense and category API
└── users/         User model and authentication
docs/screenshots/  README images
scripts/           Setup and start scripts
```
