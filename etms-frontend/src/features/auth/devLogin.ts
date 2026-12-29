// Saves logging in again and again during development. The account comes from
// etms-frontend/.env. DEV is false in production builds, which removes it.
const email = import.meta.env.DEV ? import.meta.env.VITE_DEV_LOGIN_EMAIL : "";
const password = import.meta.env.DEV
    ? import.meta.env.VITE_DEV_LOGIN_PASSWORD
    : "";

export const devLogin = email && password ? { email, password } : null;

let isAutomatic = true;

// Logging out or signing up means another account is wanted, so the login page
// then only fills in the form. Reloading the page turns this on again.
export function stopAutoLogin() {
    isAutomatic = false;
}

export const shouldAutoLogin = () => devLogin !== null && isAutomatic;
