import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  timeout: 30_000,
  reporter: [["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    // ką saugoti:
    screenshot: "only-on-failure", // arba 'on', jei nori visada
    video: "retain-on-failure", // arba 'on'
    trace: "retain-on-failure", // super naudinga – pilna sesija su tinklu/konsolėm
    baseURL: "https://opensource-demo.orangehrmlive.com",
    actionTimeout: 10_000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
