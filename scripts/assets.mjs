import sharp from "sharp";
import { copyFileSync as copy } from "node:fs";
const base = "public/assets/",
  b = base + "brand/",
  logo = () => sharp(b + "original.png");
for (let [name, left, top, width, height, res] of [
  ["mr", 213, 244, 855, 497, 256],
  ["name", 68, 756, 1128, 264, 420],
  ["full", 64, 240, 1136, 784, 600],
]) {
  await logo()
    .extract({ left, top, width, height })
    .resize(res)
    .webp({ quality: 96, smartSubsample: true })
    .toFile(b + name + ".webp");
}
await sharp(b + "mr.webp")
  .resize(64, 64, { fit: "contain", background: "white" })
  .png()
  .toFile("public/icon.png");
await sharp("work/hero.png")
  .resize(1200, 630, { fit: "contain", position: "right", background: "white" })
  .composite([
    {
      input: await sharp(b + "full.webp")
        .resize(460)
        .png()
        .toBuffer(),
      left: 55,
      top: 158,
    },
  ])
  .jpeg({ quality: 88 })
  .toFile("public/share.jpg");
await sharp("work/hero.png")
  .resize(800)
  .extract({ left: 0, top: 156, width: 800, height: 600 })
  .avif({ quality: 54 })
  .toFile(base + "facade.avif");
for (let size of [720, 1280])
  await sharp("work/hero.png")
    .resize(size)
    .webp({ quality: 86 })
    .toFile(base + "hero" + size + ".webp");
for (let [i, x] of ["token", "office", "tax", "shop"].entries())
  await sharp("work/sheet.png")
    .extract({
      left: (i % 2) * 768 + 5,
      top: Math.floor(i / 2) * 512 + 5,
      width: 758,
      height: 502,
    })
    .webp({ quality: 88 })
    .toFile(base + x + ".webp");
for (let family of ["manrope", "cormorant-garamond"]) {
  const dir = "node_modules/@fontsource-variable/" + family + "/";
  copy(dir + "LICENSE", base + family + "-LICENSE.txt");
  for (const style of family === "manrope" ? ["normal"] : ["normal", "italic"])
    copy(
      dir + "files/" + family + "-latin-wght-" + style + ".woff2",
      base + family + "-" + style + ".woff2",
    );
}
