import { defineConfig } from "@playwright/test";

// Runs the real frontend and backend against a separate SQLite database, on
// their own ports, so tests never touch development data.
const python = ".venv/bin/python";
const isCI = !!process.env.CI;

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    forbidOnly: isCI,
    timeout: 15_000,
    retries: isCI ? 1 : 0,
    use: {
        baseURL: "http://localhost:5174",
        // Use the installed Chrome locally. CI installs Playwright's Chromium.
        channel: isCI ? undefined : "chrome",
        screenshot: "only-on-failure",
        trace: "retain-on-failure",
    },
    webServer: [
        {
            command: `${python} manage.py migrate && ${python} manage.py runserver localhost:8001 --noreload`,
            cwd: "../etmsBackend",
            url: "http://localhost:8001/admin/login/",
            env: {
                DJANGO_SECRET_KEY: "used-only-for-browser-tests-0123456789abcdef",
                DJANGO_DEBUG: "True",
                DJANGO_DB_ENGINE: "django.db.backends.sqlite3",
                DJANGO_DB_NAME: "e2e.sqlite3",
                DJANGO_DB_USER: "unused",
                DJANGO_DB_PASSWORD: "unused",
                DJANGO_GOOGLE_CLIENT_ID: "",
                DJANGO_FRONTEND_URL: "http://localhost:5174",
                // Emails become files, for the tests to read
                DJANGO_EMAIL_BACKEND:
                    "django.core.mail.backends.filebased.EmailBackend",
                DJANGO_EMAIL_FILE_PATH:
                    "../etms-frontend/node_modules/.e2e-emails",
                DJANGO_CORS_ORIGINS: "http://localhost:5174",
            },
        },
        {
            // A separate production build, so a running dev server is unaffected
            command:
                "npx vite build --outDir node_modules/.e2e --emptyOutDir && npx vite preview --outDir node_modules/.e2e --port 5174 --strictPort",
            url: "http://localhost:5174",
            env: { VITE_API_BASE_URL: "http://localhost:8001" },
        },
    ],
});
