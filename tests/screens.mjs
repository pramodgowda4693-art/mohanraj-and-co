import { chromium } from "playwright";
import sharp from "sharp";
const b = await chromium.launch({ channel: "chrome" });
for (let w of [1440, 390, 320, 768, 1024, 1920]) {
  const page = await b.newPage({
    viewport: { width: w, height: w < 500 ? 844 : 980 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", console.log);
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  const r = await page.goto("http://127.0.0.1:3127/");
  console.log(w, r.status(), await page.title());
  await page.evaluate(() => document.fonts.ready);
  await sharp(await page.screenshot())
    .resize({ width: Math.min(w, 1120) })
    .png()
    .toFile("qa-output/" + w + ".png");
  await page.close();
}
await b.close();
