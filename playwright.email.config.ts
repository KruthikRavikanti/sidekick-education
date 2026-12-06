import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

const servers = base.webServer as { command: string; env?: Record<string, string>; [key: string]: unknown }[];

export default defineConfig({
  ...base,
  testDir: "./tests/email-e2e",
  outputDir: "test-results-email",
  use: { ...base.use, baseURL: "http://localhost:3001" },
  webServer: [
    {
      ...servers[0],
      command: "backend/.venv/bin/python -m backend.accounts migrate && backend/.venv/bin/python -m uvicorn email_app:app --app-dir tests/email-e2e --host 127.0.0.1 --port 8001 --no-access-log",
      url: "http://127.0.0.1:8001/api/health",
      env: {
        ...servers[0].env,
        GOOGLE_CLIENT_ID: "",
        GOOGLE_CLIENT_SECRET: "",
        GOOGLE_REDIRECT_URI: "",
        APP_PUBLIC_URL: "http://localhost:3001",
        FRONTEND_ORIGIN: "http://localhost:3001",
        TRUSTED_ORIGINS: "http://localhost:3001",
        REQUIRE_EMAIL_VERIFICATION: "true",
        PASSWORD_SIGNUP_ENABLED: "true",
      },
    },
    {
      ...servers[1],
      command: "npm run dev -- --port 3001",
      url: "http://localhost:3001",
      env: { BACKEND_URL: "http://127.0.0.1:8001", NEXT_DIST_DIR: ".next-email" },
    },
  ],
});
