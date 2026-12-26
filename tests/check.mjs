import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
const origin = "http://127.0.0.1:3127";
const pwd = readFileSync("qa-output/temp", "utf8");
const widths = [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920],
  issues = [],
  titles = new Set(),
  links = new Set(),
  descriptions = new Set();
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({
  reducedMotion: "reduce",
  viewport: { width: 390, height: 844 },
});
ctx.setDefaultTimeout(4500);
const page = await ctx.newPage();
page.on("pageerror", (e) => issues.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") issues.push(m.text().slice(0, 250));
});
const at = (s) => page.locator(s).first(),
  click = async (s) => at(s).click();
let calls = 0,
  count = 0,
  forms = 0,
  faq = 0,
  checks = 0,
  whats = 0;
const paths = [
  ...(await (await fetch(origin + "/sitemap.xml")).text()).matchAll(
    /<loc>https:\/\/mohanrajandco.com([^<]+)<\/loc>/g,
  ),
].map((m) => m[1]);
async function post(a, body = {}, orig = origin) {
  return ctx.request.post(origin + "/api/" + a + "/", {
    data: body,
    headers: { Origin: orig, "x-real-ip": "qa-run-" + ++calls },
  });
}
async function list() {
  return await (await post("list")).json();
}
try {
  assert.equal(paths.length, 25);
  for (const a of ["list", "save", "update", "delete", "logout"])
    assert.equal((await post(a)).status(), 401);
  assert.equal((await post("enquiry", { name: "foo" })).status(), 400);
  assert.equal(
    (await post("list", {}, "https://example.invalid")).status(),
    403,
  );
  assert.equal(
    (
      await post("login", { email: "test@example.com", password: "wrong" })
    ).status(),
    401,
  );
  assert.equal(
    (await fetch(origin + "/services/payroll-management/")).status,
    404,
  );
  assert.equal(
    (await fetch(origin + "/knowledge-centre/private-limited-company-vs-llp/"))
      .status,
    404,
  );
  const token = Math.floor(Math.random() * 900000) + 100000;
  for (const path of paths) {
    await page.setExtraHTTPHeaders({
      "x-real-ip": "qa-" + token + "-" + count,
    });
    const res = await page.goto(origin + path);
    assert.equal(res.status(), 200);
    assert.equal(await page.locator("h1").count(), 1);
    const title = await page.title(),
      desc = await at("meta[name=description]").getAttribute("content");
    assert(title && desc && !titles.has(title) && !descriptions.has(desc));
    titles.add(title);
    descriptions.add(desc);
    assert.equal(
      await at("link[rel=canonical]").getAttribute("href"),
      "https://mohanrajandco.com" + path,
    );
    assert(await page.locator('meta[property="og:image"]').count());
    JSON.parse(await at('script[type="application/ld+json"]').textContent());
    await page.evaluate(() => document.fonts.ready);
    const data = await page.evaluate(() =>
      Array.from(document.links).map((l) => l.href),
    );
    for (const url of data) {
      if (url.startsWith(origin)) links.add(new URL(url).pathname);
      if (url.startsWith("https://wa.me/")) {
        const u = new URL(url);
        assert(
          ["/919900714101", "/"].includes(u.pathname) &&
            u.searchParams.get("text"),
        );
        whats++;
      }
    }
    for (const width of widths) {
      await page.setViewportSize({ width, height: width === 768 ? 480 : 844 });
      const problems = await page.evaluate(() => {
        const a = [];
        if (document.documentElement.scrollWidth > innerWidth)
          a.push("overflow " + document.documentElement.scrollWidth);
        for (const el of document.querySelectorAll(
          "h1,h2,.head,.btn,summary,.rail,.choices button",
        )) {
          const r = el.getBoundingClientRect();
          if (
            r.width &&
            (r.left < -0.5 ||
              r.right > innerWidth + 0.5 ||
              el.scrollWidth > el.clientWidth + 2)
          )
            a.push(el.tagName + " " + el.innerText.slice(0, 24));
        }
        return a;
      });
      if (problems.length) issues.push([path, width, problems]);
      count++;
    }
    await page.setViewportSize({ width: 390, height: 844 });
    for (const el of await page.locator(".faq summary").all()) {
      await el.click();
      assert(await el.evaluate((e) => e.parentElement.open));
      await el.click();
      faq++;
    }
    if (path === "/" || path === "/services/") {
      for (const row of await page.locator(".row button").all()) {
        await row.click();
        assert(await at(".compact .preview").isVisible());
        await row.click();
      }
      if (path === "/")
        for (let i = 0; i < 8; i++) {
          await page.locator(".choices button").nth(i).click();
          while (await page.locator(".choices button").count())
            await click(".choices button");
          assert(await at(".result").isVisible());
          checks++;
          await click('button:has-text("Start again")');
        }
    }
    if (path.startsWith("/services/") && path !== "/services/") {
      while (await page.locator(".choices button").count())
        await click(".choices button");
      assert(await at(".result").isVisible());
      checks++;
      await click('button:has-text("Edit my answers")');
      while (await page.locator(".choices button").count())
        await page.locator(".choices button").last().click();
      const wa = await at(".result .outline").getAttribute("href");
      assert(wa.startsWith("https://wa.me/919900714101?text="));
      await click('.result a[href="#enquire"]');
      assert((await at("textarea").inputValue()).length > 20);
    }
    if (await page.locator(".consult form").count()) {
      await click(".consult form button");
      await at("[aria-invalid=true]").waitFor();
      assert((await page.locator("[aria-invalid=true]").count()) >= 3);
      await at("[name=name]").fill("Demo Enquiry");
      await at("[name=phone]").fill(
        (forms % 2 ? "+91 " : "") +
          "97" +
          token +
          String(forms).padStart(2, "0"),
      );
      if (!(await at("select[name=service]").inputValue()))
        await at("select[name=service]").selectOption("general");
      await at("[name=consent]").check();
      await click(".consult form button");
      await at(".success").waitFor();
      assert.match(await at(".success strong").innerText(), /^MR-/);
      forms++;
    }
    console.log(path, "checked");
  }
  for (const link of links) assert(paths.includes(link), link);
  console.log({ count, forms, checks, faq, whats, internal: links.size });
  await page.goto(origin + "/");
  await click(".menu");
  await at("dialog").waitFor();
  await page.keyboard.press("Escape");
  assert(!(await at("dialog").isVisible()));
  await page.setViewportSize({ width: 1440, height: 900 });
  await click(".navgroup button");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  assert(!(await at(".mega").isVisible()));
  await page.goto(origin + "/knowledge-centre/");
  await at("input[type=search]").fill("nonsense");
  assert.equal(await page.locator(".story").count(), 0);
  await at("input[type=search]").fill("");
  await at("select").selectOption({ label: "E-tendering" });
  assert.equal(await page.locator(".story").count(), 1);
  await page.goto(origin + "/admin/");
  await at("[name=email]").fill("test@example.com");
  await at("[name=password]").fill(pwd);
  await click("form button");
  await at(".record").waitFor();
  const saved = await list();
  assert(saved.rows.length >= forms);
  assert.equal(saved.site.articles.length, 30);
  assert.equal(saved.site.services.length, 26);
  const r = saved.rows[0];
  await post("update", {
    id: r.id,
    status: "Follow-up",
    follow: "2027-02-02",
    notes: "=1+1",
  });
  const again = (await list()).rows[0];
  assert.equal(again.notes, "=1+1");
  assert.equal(again.status, "Follow-up");
  assert.equal(again.follow, "2027-02-02");
  await page.reload();
  await at(".record").waitFor();
  const dl = page.waitForEvent("download");
  await click('button:has-text("Export CSV")');
  assert(readFileSync(await (await dl).path(), "utf8").includes("'=1+1"));
  const draft = saved.site.articles[8];
  assert.equal(
    (
      await post("save", {
        kind: "articles",
        item: { ...draft, published: true },
      })
    ).status(),
    200,
  );
  assert.equal(
    (await fetch(origin + "/knowledge-centre/" + draft.slug + "/")).status,
    200,
  );
  await post("save", { kind: "articles", item: draft });
  assert.equal(
    (await fetch(origin + "/knowledge-centre/" + draft.slug + "/")).status,
    404,
  );
  assert.equal((await post("delete", { id: r.id })).status(), 400);
  for (const row of saved.rows)
    await post("delete", { id: row.id, confirm: true });
  assert.equal((await list()).rows.length, 0);
  await post("logout");
  assert.equal((await post("list")).status(), 401);
  console.log("Admin, export, authentication and publication checks passed");
  console.log(JSON.stringify(issues.slice(0, 20)));
  assert.equal(issues.length, 0);
} finally {
  writeFileSync("qa-output/issues.json", JSON.stringify(issues));
  await b.close();
}
