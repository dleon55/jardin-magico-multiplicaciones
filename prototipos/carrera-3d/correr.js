// Carrera de un terópodo sin animación propia. Cada pie se coloca con cinemática inversa:
// mientras apoya, queda clavado al suelo y el cuerpo pasa por encima; al levantarse, se recoge y se lanza adelante.
import * as THREE from "three";
const G = Math.PI / 180, suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, mez = (a, b, k) => a + (b - a) * k;
// Medidas del esqueleto en reposo (plano de avance: f = adelante, u = arriba), desde la cadera.
const LF = 1.003, LT = 1.258, LM = 0.805, REPOSO = { femur: 20.4, tibia: -29, meta: 25, dedo: 87 }, ALTO_CADERA = 2.77, CADERA_ADELANTE = 0.73;
const ang = (f, u) => Math.atan2(f, -u) / G;                    // 0 = hacia abajo, positivo = punta hacia adelante
function pata(p, apoyo, h, zancada, brio) {
  let f, u, meta, dedo;
  if (p < apoyo) { const s = p / apoyo; f = zancada * (0.5 - s) + 0.05; u = -h; meta = 28 - 66 * s ** 1.5; dedo = 90; }
  else { const w = (p - apoyo) / (1 - apoyo); f = zancada * (-0.5 + suave(w)) + 0.05; u = -h + (1.0 + 0.5 * brio) * Math.sin(Math.PI * w ** 0.65);
    meta = w < 0.3 ? -38 - 57 * suave(w / 0.3) : -95 + 123 * suave((w - 0.3) / 0.7);
    dedo = mez(meta + 28, 90, Math.min(1, Math.max(1 - w / 0.15, (w - 0.8) / 0.2, 0))); }
  let af = f - LM * Math.sin(meta * G), au = u + LM * Math.cos(meta * G), d = Math.hypot(af, au);
  const dmax = LF + LT - 0.03; if (d > dmax) { af *= dmax / d; au *= dmax / d; d = dmax; }
  const a = (LF * LF - LT * LT + d * d) / (2 * d), alt = Math.sqrt(Math.max(0, LF * LF - a * a)), px = af * a / d, pu = au * a / d;
  let kf = px - au / d * alt, ku = pu + af / d * alt; if (px + au / d * alt > kf) { kf = px + au / d * alt; ku = pu - af / d * alt; }   // la rodilla siempre va por delante
  return { femur: ang(kf, ku), tibia: ang(af - kf, au - ku), meta, dedo };
}
export function prepararCarrera(raiz) {
  const h = {}; raiz.traverse((o) => { if (o.isBone) h[o.name.replace(/[^A-Za-z0-9]/g, "")] = o; });
  // Algunas partes de dentro de la boca no vienen atadas a ningún hueso y se quedarían quietas en el aire: se atan a la cabeza.
  let sueltos = 0;
  raiz.traverse((o) => { if (!o.isSkinnedMesh || o.geometry.userData.reparado) return; o.geometry.userData.reparado = true; const cab = o.skeleton.bones.findIndex((b) => b.name.replace(/[^A-Za-z0-9]/g, "") === "Bone016"), w = o.geometry.attributes.skinWeight, ix = o.geometry.attributes.skinIndex;
    const neutro = o.skeleton.bones.findIndex((b) => /neutral/i.test(b.name)); 
    for (let i = 0; i < w.count; i++) { const v = [ix.getX(i), ix.getY(i), ix.getZ(i), ix.getW(i)]; if (w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) < 0.01) { ix.setXYZW(i, cab, 0, 0, 0); w.setXYZW(i, 1, 0, 0, 0); sueltos++; } else if (neutro >= 0 && v.includes(neutro)) { ix.setXYZW(i, ...v.map((k) => (k === neutro ? cab : k))); sueltos++; } } w.needsUpdate = ix.needsUpdate = true; });
  window.SUELTOS = (window.SUELTOS || 0) + sueltos;
  raiz.updateWorldMatrix(true, true);
  const datos = {};
  for (const [n, b] of Object.entries(h)) {
    const q = b.getWorldQuaternion(new THREE.Quaternion()).invert();
    datos[n] = { b, q0: b.quaternion.clone(), p0: b.position.clone(), ejeX: new THREE.Vector3(1, 0, 0).applyQuaternion(q), ejeY: new THREE.Vector3(0, 1, 0).applyQuaternion(q), ejeZ: new THREE.Vector3(0, 0, 1).applyQuaternion(q) };
  }
  const t1 = new THREE.Quaternion();
  // cabeceo positivo = la punta que mira abajo se va hacia atrás (o el morro baja); guiñada y balanceo, en grados.
  const girar = (n, cabeceo = 0, guinada = 0, balanceo = 0) => { const d = datos[n]; if (!d) return; d.b.quaternion.copy(d.q0); if (guinada) d.b.quaternion.multiply(t1.setFromAxisAngle(d.ejeY, guinada * G)); if (balanceo) d.b.quaternion.multiply(t1.setFromAxisAngle(d.ejeZ, balanceo * G)); if (cabeceo) d.b.quaternion.multiply(t1.setFromAxisAngle(d.ejeX, -cabeceo * G)); };
  const PATAS = [["Bone022", "Bone023", "Bone040", ["Bone045", "Bone048"], "Bone051", 0], ["Bone041", "Bone042", "Bone043", ["Bone054", "Bone057"], "Bone060", 0.5]];
  const COLA = ["Bone", "Bone004", "Bone003", "Bone002", "Bone006", "Bone005", "Bone001", "Bone008", "Bone007", "Bone009"], CUELLO = ["Bone013", "Bone015", "Bone014"];
  const arribaRaiz = datos.Bone010.ejeY.clone().applyQuaternion(datos.Bone010.q0);
  const posar = function (ciclo, apoyo = 0.35, brio = 0.6) {
    const pA = ((ciclo % 1) + 1) % 1, v = 2 * Math.PI * pA, v2 = 4 * Math.PI * (pA - apoyo / 2);
    const morro = 3 + 6 * brio + 1.6 * Math.sin(v2 + 0.9), guin = (2.5 + 2 * brio) * Math.sin(v + 0.5), bal = (1.5 + 2 * brio) * Math.sin(v + 1.2);
    const bote = -(0.06 + 0.09 * brio) * Math.cos(v2), alto = ALTO_CADERA - 0.2 - 0.12 * brio + bote;
    const raizD = datos.Bone010; raizD.b.position.copy(raizD.p0).addScaledVector(arribaRaiz, alto - ALTO_CADERA);
    girar("Bone010", morro, guin, bal);
    const hCadera = alto - CADERA_ADELANTE * Math.sin(morro * G), zancada = 1.9 + 0.5 * brio;
    for (const [femur, tibia, meta, dedos, garra, des] of PATAS) {
      const a = pata((pA + des) % 1, apoyo, hCadera, zancada, brio);
      const dF = -(a.femur - REPOSO.femur), dT = -(a.tibia - REPOSO.tibia), dM = -(a.meta - REPOSO.meta), dD = -(a.dedo - REPOSO.dedo);
      girar(femur, dF - morro); girar(tibia, dT - dF); girar(meta, dM - dT); for (const d of dedos) girar(d, dD - dM); girar(garra, (dD - dM) * 0.4);
    }
    girar("Bone012", -morro * 0.15 + 1.3 * Math.sin(v2 - 0.6), -guin * 0.3); girar("Bone011", -morro * 0.15 + 1.3 * Math.sin(v2 - 1.0), -guin * 0.3, -bal * 0.5);
    CUELLO.forEach((n, i) => girar(n, -morro * 0.2 + (1.6 + brio) * Math.sin(v2 - 1.3 - i * 0.35), -guin * 0.15));
    girar("Bone016", -morro * 0.1 + (1.5 + brio) * Math.sin(v2 - 2.4), 0, -bal * 0.5);
    girar("Bone017", -(6 + 4 * brio + 2 * Math.sin(v2)));                                   // la boca entreabierta, jadeando
    COLA.forEach((n, i) => girar(n, (i ? 0 : -morro * 0.75) + (1.2 + 0.8 * brio) * Math.sin(v2 - 0.8 - i * 0.55), (i ? 0 : -guin * 0.6) + (1.2 + i * 0.55) * (0.6 + 0.6 * brio) * Math.sin(v - 0.7 - i * 0.45)));
    for (const [a, b, des] of [["Bone024", "Bone026", 0.5], ["Bone025", "Bone027", 0]]) { girar(a, 14 + 6 * Math.sin(v + des * 2 * Math.PI) + 3 * Math.sin(v2), 0); girar(b, -24 + 7 * Math.sin(v2 - 0.9)); }
  };
  posar.girar = girar; return posar;
}
