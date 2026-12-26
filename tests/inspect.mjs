import { chromium } from "playwright";
import sharp from "sharp";
const b = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:3127";
const page = await b.newPage({ reducedMotion: "reduce" });
for (const [path, sel, w, n] of [
  ["/", ".discovery", 1440, "services"],
  ["/", "#finder", 390, "finder"],
  ["/", "#enquire", 390, "form"],
  ["/services/digital-signature-certificate/", ".crumbs", 390, "dsc"],
  ["/services/company-registration/", "#comparison", 320, "table"],
  ["/knowledge-centre/", ".crumbs", 1280, "knowledge"],
  ["/about/", ".value", 390, "values"],
]) {
  await page.setViewportSize({ width: w, height: 900 });
  await page.goto(base + path);
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator(sel)
    .first()
    .evaluate((el) => el.scrollIntoView());
  await page.waitForTimeout(350);
  await sharp(await page.screenshot())
    .resize({ width: Math.min(w, 950) })
    .png()
    .toFile("qa-output/" + n + ".png");
}
await b.close();
