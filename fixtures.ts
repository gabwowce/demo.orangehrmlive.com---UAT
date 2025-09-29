import { test as base, expect } from "@playwright/test";
import fs from "fs";
import path from "path";
import { logRow } from "./utils/logger";

export const test = base.extend({});
export { expect };

function ensureDir(p: string) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

test.afterEach(async ({ page, browserName }, testInfo) => {
  const now = new Date().toISOString();
  const title = testInfo.title ?? "";
  const caseId = (title.split(":")[0] || "").trim(); // pvz. LOGIN_01
  const scenario = (caseId.split("_")[0] || "").trim(); // pvz. LOGIN

  const shotsDir = path.join(process.cwd(), "reports", "screenshots");
  ensureDir(shotsDir);

  let screenshotPath = "";
  if (testInfo.status !== "passed") {
    const fileName = `${caseId || "NOID"}-${Date.now()}.png`;
    const full = path.join(shotsDir, fileName);
    await page.screenshot({ path: full });
    screenshotPath = path.relative(process.cwd(), full);
  }

  const tracePath =
    testInfo.attachments?.find((a) => a.name === "trace")?.path ?? "";
  const status = testInfo.status ?? "unknown";
  const durationMs = testInfo.duration ?? 0;
  const errorMsg = testInfo.error?.message ?? "";
  const projectName = testInfo.project?.name ?? "";

  await logRow({
    datetime: now,
    case_id: caseId,
    scenario,
    title,
    status,
    duration_ms: durationMs,
    error: errorMsg,
    screenshot: screenshotPath,
    trace: tracePath,
    project: projectName,
    browser: browserName,
  });
});
