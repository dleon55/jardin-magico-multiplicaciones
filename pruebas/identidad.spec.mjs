// La identidad del juego: un nombre, un lema y un objetivo dichos al entrar, y el
// mismo nombre en todo lo que se instala, se comparte o se imprime (docs/ESTILO.md).
import { test, expect } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";

const NOMBRE = "Lumi y las tablas";
const raiz = (ruta) => new URL(`../${ruta}`, import.meta.url);

test("al entrar se lee el nombre, el lema y qué se va a lograr", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#screen-welcome h1")).toHaveText(NOMBRE);
  await expect(page.locator("#lema")).toHaveText("Aprende las tablas, crece tu mundo");
  await expect(page.locator("#bienvenida-texto")).toHaveText("Sábete las tablas del 1 al 9. Diez minutos al día.");
  await expect(page.locator("#screen-welcome button.bubble-font").last()).toContainText("¡A jugar!");
  await expect(page).toHaveTitle(NOMBRE);
});

test("«Lumi» es lo más grande del nombre y el botón de entrar es el naranja de la marca", async ({ page }) => {
  await page.goto("./");
  const tam = (sel) => page.locator(sel).evaluate((n) => parseFloat(getComputedStyle(n).fontSize));
  expect(await tam("#screen-welcome h1 .marca-lumi")).toBeGreaterThan(1.5 * await tam("#screen-welcome h1 span:last-child"));
  const fondo = await page.locator("#screen-welcome button.bubble-font").last().evaluate((n) => getComputedStyle(n).backgroundColor);
  expect(fondo).toBe("rgb(194, 65, 12)");
});

test("el aparato lo instala con el nombre nuevo, el color de la marca y a Lumi de icono", async ({ page }) => {
  const m = JSON.parse(await readFile(raiz("manifest.webmanifest"), "utf8"));
  expect(m).toMatchObject({ name: NOMBRE, short_name: "Lumi", theme_color: "#0f766e" });
  await page.goto("./");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0f766e");
  const icono = await readFile(raiz("iconos/icono.svg"), "utf8");
  expect(icono).toContain('fill="#0f766e"');
  expect(icono).toContain("clipPath");   // el cuerpo de Lumi, no el girasol de antes
  expect(icono).not.toContain("var(");   // un icono no tiene hoja de estilos que resuelva variables
});

test("el nombre de antes no queda en nada de lo que ve quien juega, enseña o recibe la carta", async () => {
  const archivos = ["index.html", "manifest.webmanifest", "presentacion.html", "privacidad.html", "README.md",
    ...(await readdir(raiz("js/"))).map((a) => `js/${a}`),
    ...(await readdir(raiz("docs/"))).filter((a) => a.endsWith(".html")).map((a) => `docs/${a}`)];
  const quedan = [];
  for (const a of archivos) if (/jard[ií]n m[aá]gico/i.test(await readFile(raiz(a), "utf8"))) quedan.push(a);
  expect(quedan).toEqual([]);
});
