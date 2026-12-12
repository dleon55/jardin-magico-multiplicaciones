// Errores de lógica encontrados en la revisión del 12 de diciembre de 2026, uno por prueba.
import { test, expect } from "@playwright/test";

async function alMenu(page) {
  await page.goto("./");
  await page.fill("#player-name", "Ana");
  await page.click("#screen-welcome button:has-text('A jugar')");
  await page.evaluate(() => almacen.guardar("diagnostico", "saltado"));
}

test("la victoria no dice «Llevas 0 multiplicaciones en camino» al repasar lo que ya se sabe", async ({ page }) => {
  await alMenu(page);
  const r = await page.evaluate(() => {
    const d = (k) => new Date(Date.parse(hoy()) - k * 86400000).toISOString().slice(0, 10);
    for (let b = 1; b <= 10; b++) hechos[claveHecho(2, b)] = [{ d: d(1), m: "e", ok: 1, ms: 2000 }, { d: d(0), m: "e", ok: 1, ms: 2000 }];
    florecidasAlEmpezar = new Set(Object.keys(hechos));
    hechosDeLaPartida = new Set(Object.keys(hechos));
    return fraseDeLoAprendido();
  });
  expect(r).not.toMatch(/Llevas 0/);
  expect(r).toMatch(/^Repasaste \d+ multiplicaciones que ya sabías: así no se olvidan\.$/);
});

test("la racha cuenta los días jugados aunque hoy se juegue mucho la misma tabla", async ({ page }) => {
  await alMenu(page);
  const r = await page.evaluate(() => {
    const ayer = fechaMenos(hoy(), 1);
    // Ayer: un intento de 7 × 8. Hoy: siete más, que dejan fuera el de ayer (se guardan 6).
    hechos[claveHecho(7, 8)] = [{ d: ayer, m: "o", ok: 1, ms: 1500 }];
    anotarDiaJugado(ayer);
    for (let i = 0; i < 7; i++) registrarIntento(7, 8, true, { modo: "o", ms: 1500 });
    return [intentosDe(7, 8).some((x) => x.d === ayer), diasSeguidosJugando(), saludoDeLumi(new Date())];
  });
  expect(r[0]).toBe(false);   // el intento de ayer ya no está entre los últimos 6
  expect(r[1]).toBe(2);       // pero el día sí cuenta
  expect(r[2]).toContain("Llevas 2 días seguidos");
});

test("los tiempos que redondean a un minuto se escriben bien, y «1 segundo» va en singular", async ({ page }) => {
  await page.goto("./");
  const r = await page.evaluate(() => [minSeg(119600), minSeg(59700), minSeg(72000), segundos(960), segundos(1040), segundos(2500)]);
  expect(r).toEqual(["2:00", "1:00", "1:12", "1 segundo", "1 segundo", "2,5 segundos"]);
});

test("los banderines y las semanas de repaso siguen contando después de 60", async ({ page }) => {
  await alMenu(page);
  const r = await page.evaluate(() => {
    const dias = Array.from({ length: 70 }, (_, k) => fechaMenos(hoy(), 70 - k));
    almacen.guardar("expediciones", JSON.stringify(dias));
    expedicion = { paso: 2 };
    completarExpedicion();
    return leerExpediciones().length;
  });
  expect(r).toBe(71);
});

test("«Seguir» propone la Aventura mientras el jefe final no esté vencido, aunque ya esté abierto", async ({ page }) => {
  await alMenu(page);
  const r = await page.evaluate(() => {
    const d = (k) => new Date(Date.parse(hoy()) - k * 86400000).toISOString().slice(0, 10);
    for (let a = 1; a <= 9; a++) for (let b = 1; b <= 10; b++) hechos[claveHecho(a, b)] = [{ d: d(1), m: "e", ok: 1, ms: 2000 }, { d: d(0), m: "e", ok: 1, ms: 2000 }];
    almacen.guardar("repasos", JSON.stringify([lunesDe(hoy())]));   // el repaso de la semana, ya hecho
    const ultimo = AVENTURA_MUNDOS.length * NIVELES_POR_MUNDO - 1;
    aventuraGuardada.alcanzado = ultimo;
    for (let m = 0; m < AVENTURA_MUNDOS.length; m++) aventuraGuardada.estrellas[claveNivel(m, 0)] = 1;
    const antes = siguientePaso().tipo;
    aventuraGuardada.estrellas[claveNivel(AVENTURA_MUNDOS.length - 1, NIVELES_POR_MUNDO - 1)] = 2;
    return [antes, siguientePaso().tipo];
  });
  expect(r).toEqual(["aventura", "logica"]);
});

test("dos enemigos que llegan con el último corazón terminan el nivel una sola vez", async ({ page }) => {
  await alMenu(page);
  const r = await page.evaluate(() => {
    mostrarAventura(); aventura.manual = true; empezarNivel(0, 0);
    let fines = 0;
    const real = terminarNivel;
    terminarNivel = (...x) => { fines++; return real(...x); };
    aventura.corazones = 1;
    const [e1] = aventura.enemigos.length ? aventura.enemigos : [{ op: { texto: "2 × 3", respuesta: 6 }, x: 0.5, lado: "izq" }];
    enemigoLlega(e1); enemigoLlega(e1);
    terminarNivel = real;
    return [fines, aventura.corazones];
  });
  expect(r).toEqual([1, 0]);
});
