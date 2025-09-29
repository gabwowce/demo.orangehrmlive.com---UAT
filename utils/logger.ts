import fs from "fs";
import path from "path";

const LOG_DIR = path.join(process.cwd(), "reports");
const CSV = path.join(LOG_DIR, "UAT_Test_Log_RUN.csv");

function ensureFile() {
  if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
  if (!fs.existsSync(CSV)) {
    fs.writeFileSync(
      CSV,
      "datetime,case_id,scenario,title,status,duration_ms,error,screenshot,trace,project,browser\n",
      "utf8"
    );
  }
}

type Row = {
  datetime: string;
  case_id: string;
  scenario: string;
  title: string;
  status: string;
  duration_ms: number;
  error: string;
  screenshot: string;
  trace: string;
  project: string;
  browser: string;
};

export async function logRow(row: Row) {
  ensureFile();
  const esc = (s: string) => `"${(s || "").replace(/"/g, '""')}"`;
  const line =
    [
      row.datetime,
      row.case_id,
      row.scenario,
      row.title,
      row.status,
      String(row.duration_ms),
      row.error,
      row.screenshot,
      row.trace,
      row.project,
      row.browser,
    ]
      .map(esc)
      .join(",") + "\n";
  fs.appendFileSync(CSV, line, "utf8");
}
