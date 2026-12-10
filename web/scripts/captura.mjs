// Capturas para verificar páginas. Uso:
//   node scripts/captura.mjs <url> <salida.png> [--tema dark|light] [--ancho 1440] [--alto 900] [--completa] [--esperar 1500]
// Hace scroll hasta abajo antes de capturar con --completa para disparar las animaciones de entrada.
import { chromium } from "playwright-core";

const [url, out, ...rest] = process.argv.slice(2);
if (!url || !out) {
  console.error("Uso: node scripts/captura.mjs <url> <salida.png> [--tema light] [--ancho 390] [--completa]");
  process.exit(1);
}
const opt = (name, def) => {
  const i = rest.indexOf(`--${name}`);
  return i === -1 ? def : rest[i + 1];
};
const tema = opt("tema", "dark");
const ancho = Number(opt("ancho", 1440));
const alto = Number(opt("alto", 900));
const esperar = Number(opt("esperar", 1500));
const completa = rest.includes("--completa");

const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1 });
await page.addInitScript((t) => localStorage.setItem("theme", t), tema);
const errores = [];
page.on("pageerror", (e) => errores.push(e.message));
page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
await page.goto(url, { waitUntil: "load" });
if (completa) {
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += Math.round(alto * 0.6)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(250);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}
await page.waitForTimeout(esperar);
await page.screenshot({ path: out, fullPage: completa });
await browser.close();
if (errores.length) console.log("Errores de consola:\n" + errores.join("\n"));
console.log("ok", out);
