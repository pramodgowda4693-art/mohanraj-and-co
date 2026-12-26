import { chromium } from "playwright";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
const origin = "http://127.0.0.1:3127";
const b = await chromium.launch({ channel: "chrome" });
const page = await b.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const unique = randomUUID();
async function post(a, data, k = unique) {
  return page.request.post(origin + "/api/" + a + "/", {
    headers: { Origin: origin, "x-real-ip": k },
    data,
  });
}
try {
  const msg = {
    name: "QA Visitor",
    phone: "988" + String(Date.now()).slice(-7),
    email: "",
    method: "Any",
    service: "general",
    key: randomUUID(),
    consent: "on",
    company_url: "",
    message: "Can we discuss my business?",
  };
  for (const test of [
    { message: "PAN ABCDE4567F" },
    { phone: "999" },
    { consent: "" },
    { company_url: "test" },
    { service: "audit-and-assurance" },
    { email: "not valid" },
  ])
    assert.equal((await post("enquiry", { ...msg, ...test })).status(), 400);
  const first = await post("enquiry", msg);
  assert.equal(first.status(), 201);
  const id = (await first.json()).id;
  assert.equal((await (await post("enquiry", msg)).json()).id, id);
  assert.equal(
    (await post("enquiry", { ...msg, key: randomUUID() })).status(),
    409,
  );
  for (let i = 0; i < 3; i++) await post("enquiry", {});
  assert.equal((await post("enquiry", {})).status(), 429);
  assert.equal(
    (
      await post("login", {
        email: "test@example.com",
        password: readFileSync("qa-output/temp", "utf8"),
      })
    ).status(),
    200,
  );
  assert.equal((await post("delete", { id, confirm: true })).status(), 200);
  await post("logout", {});
  console.log("Spam, privacy, duplicate and rate-limit checks passed");
  await page.goto(origin + "/");
  const intro = page.locator(".intro");
  assert(await intro.evaluate((e) => e.classList.contains("play")));
  await page.waitForTimeout(1600);
  assert(!(await intro.isVisible()));
  await page.reload();
  assert(!(await intro.evaluate((e) => e.classList.contains("play"))));
  await page.locator(".menu").tap();
  await page.locator("dialog summary").first().tap();
  await page.locator("dialog details a").first().tap();
  await page.waitForURL("**/services/digital-signature-certificate/#section-6");
  await page.setViewportSize({ width: 844, height: 390 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (let i = 0; i < 4; i++)
    await page.locator(".choices button").first().tap();
  const link = page.locator(".result a[download]");
  assert(
    decodeURIComponent(await link.getAttribute("href")).includes(
      "New Digital Signature",
    ),
  );
  await page.emulateMedia({ media: "print" });
  assert(await page.locator(".result").isVisible());
  await page.emulateMedia({ media: "screen" });
  await page.locator('.result a[href="#enquire"]').tap();
  assert((await page.locator("textarea").inputValue()).includes("MCA"));
  await page.route("**/api/enquiry/", (r) => r.abort());
  await page.locator("[name=name]").fill("Demo Retry");
  await page.locator("[name=phone]").fill("9999999999");
  await page.locator("[name=consent]").check();
  await page.locator("form button").click();
  await page.getByText("Retry", { exact: true }).waitFor({ timeout: 5000 });
  assert.equal(await page.locator(".success").count(), 0);
  console.log(
    "Intro, touch navigation, orientation, checklist and network failure checks passed",
  );
  const plain = await b.newPage({ javaScriptEnabled: false });
  await plain.goto(origin + "/");
  assert.equal(await plain.locator(".row noscript a").count(), 8);
  assert(await plain.locator("h1").isVisible());
  await page.route("**/assets/facade.avif", (r) => r.abort());
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 160,
    downloadThroughput: 200000,
    uploadThroughput: 90000,
  });
  await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
  assert(await page.locator("h1").isVisible());
  assert(await page.locator(".hero a").first().isVisible());
  assert.equal(errors.length, 0, errors.join(","));
  console.log(
    "No-script access, throttled loading and missing hero checks passed",
  );
} finally {
  await b.close();
}
