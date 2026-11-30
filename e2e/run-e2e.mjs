import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve(import.meta.dirname, "..");

async function waitForUrl(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry until deadline
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startProcess(command, args, env = {}) {
  const proc = spawn(command, args, {
    cwd: ROOT,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
    shell: command.endsWith(".cmd")
  });
  proc.stderr.on("data", (d) => process.stderr.write(d));
  return proc;
}

function stopProcess(proc) {
  if (!proc || proc.killed) return;
  if (process.platform === "win32" && proc.pid) {
    spawn("taskkill", ["/pid", String(proc.pid), "/t", "/f"], {
      stdio: "ignore"
    });
  } else {
    proc.kill("SIGTERM");
  }
}

async function run() {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const shotRoot = path.join(ROOT, "e2e", "screenshots", stamp);
  await fs.mkdir(path.join(shotRoot, "flow-1-home"), { recursive: true });
  await fs.mkdir(path.join(shotRoot, "flow-2-filter"), { recursive: true });
  await fs.mkdir(path.join(shotRoot, "flow-3-detail"), { recursive: true });
  await fs.mkdir(path.join(shotRoot, "flow-4-mobile"), { recursive: true });

  const apiProc = startProcess(process.execPath, ["apps/api/dist/index.js"], {
    PORT: "8080",
    SEED_DATA_PATH: path.join(ROOT, "data", "members.json")
  });
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
  const webProc = startProcess(
    npmCmd,
    ["run", "start", "--workspace=@team/web"],
    {
      NEXT_PUBLIC_API_BASE_URL: "http://localhost:8080"
    }
  );

  const consoleErrors = [];
  const reportRows = [];
  let browser;

  try {
    await waitForUrl("http://127.0.0.1:8080/healthz");
    await waitForUrl("http://127.0.0.1:3000/");

    browser = await chromium.launch({ headless: true });

    // Flow 1: Hero + CTA + 4 member cards (Desktop 1440x900)
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 }
    });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("requestfailed", (req) => {
      consoleErrors.push(`REQ_FAILED ${req.url()} -> ${req.failure()?.errorText}`);
    });

    await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
    await page
      .getByRole("heading", { name: "AI in Action 2026 Team", exact: true })
      .waitFor();
    try {
      await page.getByText("Huỳnh Khắc Kiệt").waitFor({ timeout: 6000 });
    } catch (e) {
      console.error("PAGE BODY:", await page.innerText("body"));
      console.error("CONSOLE ERRORS:", consoleErrors);
      throw e;
    }
    await page.getByText("Trần Minh Anh (Placeholder)").waitFor();
    await page.getByText("Nguyễn Khắc Thành").waitFor();
    await page.getByText("Huỳnh Hữu Phúc").waitFor();

    const s1 = `screenshots/${stamp}/flow-1-home/01-hero-and-grid.png`;
    await page.screenshot({ path: path.join(ROOT, "e2e", s1), fullPage: true });
    reportRows.push({
      flow: "Flow 1 — Trang chủ Hero, CTA & 4 thẻ thành viên (Desktop 1440×900)",
      result: "PASS",
      shot: s1
    });

    await page.getByRole("link", { name: "Khám phá đội ngũ" }).click();

    // Flow 2: Role Filter (BE -> All)
    await page.getByRole("button", { name: "BE" }).click();
    await page.waitForTimeout(300);
    assert.equal(await page.getByText("Huỳnh Hữu Phúc").isVisible(), true);
    assert.equal(await page.getByText("Huỳnh Khắc Kiệt").isVisible(), false);
    const s2a = `screenshots/${stamp}/flow-2-filter/01-filter-be.png`;
    await page.screenshot({ path: path.join(ROOT, "e2e", s2a), fullPage: true });

    await page.getByRole("button", { name: "All" }).click();
    await page.getByText("Huỳnh Khắc Kiệt").waitFor();
    const s2b = `screenshots/${stamp}/flow-2-filter/02-filter-all.png`;
    await page.screenshot({ path: path.join(ROOT, "e2e", s2b), fullPage: true });
    reportRows.push({
      flow: "Flow 2 — Lọc theo vai trò (BE → All)",
      result: "PASS",
      shot: s2a
    });

    // Flow 3: Member Detail route (/members/pm-01)
    await page.locator('a[href="/members/pm-01"]').click();
    await page.waitForURL("**/members/pm-01");
    await page.getByRole("heading", { name: "Huỳnh Khắc Kiệt" }).waitFor();
    await page.getByText("Website giới thiệu Team (AI in Action 2026)").waitFor();
    const mailHref = await page
      .getByRole("link", { name: /Email:/i })
      .getAttribute("href");
    assert.equal(mailHref, "mailto:kiethk.dt.vn@gmail.com");

    const s3 = `screenshots/${stamp}/flow-3-detail/01-member-pm-01.png`;
    await page.screenshot({ path: path.join(ROOT, "e2e", s3), fullPage: true });
    reportRows.push({
      flow: "Flow 3 — Hồ sơ chi tiết /members/pm-01 & kênh liên hệ",
      result: "PASS",
      shot: s3
    });

    // Flow 4: Mobile responsive check (390x844, zero horizontal overflow)
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 }
    });
    const mobilePage = await mobileCtx.newPage();
    await mobilePage.goto("http://localhost:3000/", { waitUntil: "networkidle" });
    await mobilePage.getByText("Huỳnh Khắc Kiệt").waitFor();
    const overflow = await mobilePage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(overflow, false, "Mobile viewport must not overflow horizontally");

    const s4 = `screenshots/${stamp}/flow-4-mobile/01-mobile-grid.png`;
    await mobilePage.screenshot({
      path: path.join(ROOT, "e2e", s4),
      fullPage: true
    });
    reportRows.push({
      flow: "Flow 4 — Responsive Mobile (390×844, 1 cột, không tràn ngang)",
      result: "PASS",
      shot: s4
    });

    assert.equal(
      consoleErrors.length,
      0,
      `Console errors detected: ${consoleErrors.join("; ")}`
    );

    const reportLines = [
      "# E2E Test Report — Website giới thiệu Team",
      "",
      `- **Date:** ${new Date().toISOString()}`,
      "- **Environment:** Local built `@team/api` (`http://localhost:8080`) + `@team/web` (`http://localhost:3000`) (Docker daemon unavailable on host; fallback to local Node runtime)",
      "- **Console errors:** 0",
      "",
      "## Results",
      "",
      "| Flow | Result | Screenshot |",
      "|------|--------|------------|",
      ...reportRows.map(
        (r) => `| ${r.flow} | **${r.result}** | ![${r.flow}](${r.shot}) |`
      ),
      ""
    ];
    await fs.writeFile(
      path.join(ROOT, "e2e", "E2E-REPORT.md"),
      reportLines.join("\n"),
      "utf8"
    );

    console.log("E2E PASS: 4/4 flows green, 0 console errors.");
  } finally {
    if (browser) await browser.close();
    stopProcess(webProc);
    stopProcess(apiProc);
  }
}

await run();
