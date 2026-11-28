// Gera os modelos 3D (.glb) do cardápio da Brasa Lab com three.js.
// Os pratos são montados por código, em escala real (metros), para a
// realidade aumentada colocar cada um na mesa no tamanho certo.
// Uso: node scripts/modelos-3d.mjs  → public/modelos/*.glb
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// O GLTFExporter usa FileReader, que o Node não tem
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:${blob.type || "application/octet-stream"};base64,${Buffer.from(buffer).toString("base64")}`;
      this.onloadend?.();
    });
  }
};

const OUT = path.resolve("public/modelos");
fs.mkdirSync(OUT, { recursive: true });

// Aleatório com semente: o mesmo modelo sai igual toda vez
let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const range = (a, b) => a + rand() * (b - a);

const mat = (color, roughness = 0.7, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });

/** Deforma os vértices com um ruído suave (deixa a comida menos "plástica") */
const jitter = (geometry, amount, axes = [1, 1, 1]) => {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * 91.7 + z * 47.3) * Math.cos(z * 63.1 - y * 29.9 + x * 17.2);
    pos.setXYZ(i, x + n * amount * axes[0], y + n * amount * axes[1], z + n * amount * axes[2]);
  }
  geometry.computeVertexNormals();
  return geometry;
};

/** Perfil girado em volta do eixo Y (pão, copo, prato) */
const lathe = (points, segments = 64) =>
  new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);

const mesh = (geometry, material, y = 0) => {
  const m = new THREE.Mesh(geometry, material);
  m.position.y = y;
  return m;
};

/** Prato de cerâmica embaixo de cada comida */
const plate = (radius = 0.13) =>
  mesh(
    lathe([
      [0, 0],
      [radius * 0.62, 0],
      [radius * 0.66, 0.004],
      [radius * 0.98, 0.016],
      [radius, 0.019],
      [radius * 0.97, 0.02],
      [radius * 0.64, 0.008],
      [0, 0.008],
    ]),
    mat("#f4f1ec", 0.25),
  );

/** Muitas peças pequenas viram uma malha só (sementes, batatas) */
const scatter = (count, make) => mergeGeometries(Array.from({ length: count }, (_, i) => make(i)));

// ---------------------------------------------------------------

function burger({ double = false, bacon = false } = {}) {
  const g = new THREE.Group();
  g.add(plate());
  let y = 0.008;

  const bunBottom = lathe([
    [0, 0], [0.052, 0], [0.058, 0.006], [0.06, 0.016], [0.058, 0.022], [0, 0.022],
  ]);
  g.add(mesh(jitter(bunBottom, 0.0012), mat("#c9873e", 0.8), y));
  y += 0.022;

  const lettuce = new THREE.CylinderGeometry(0.066, 0.066, 0.004, 48, 1);
  const lp = lettuce.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i), z = lp.getZ(i);
    const a = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const wave = r > 0.05 ? Math.sin(a * 14) * 0.006 : 0;
    lp.setY(i, lp.getY(i) + wave);
    const grow = r > 0.05 ? 1 + Math.sin(a * 9) * 0.05 : 1;
    lp.setX(i, x * grow);
    lp.setZ(i, z * grow);
  }
  lettuce.computeVertexNormals();
  g.add(mesh(lettuce, mat("#6aa83a", 0.6, { side: THREE.DoubleSide }), y + 0.002));
  y += 0.006;

  const patties = double ? 2 : 1;
  for (let p = 0; p < patties; p++) {
    const patty = jitter(new THREE.CylinderGeometry(0.06, 0.061, 0.017, 48, 3), 0.0016);
    g.add(mesh(patty, mat("#4a2a18", 0.95), y + 0.0085));
    y += 0.017;
    // queijo com as pontas caindo
    const cheese = new THREE.BoxGeometry(0.105, 0.003, 0.105, 16, 1, 16);
    const cp = cheese.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const x = cp.getX(i), z = cp.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.058) cp.setY(i, cp.getY(i) - (r - 0.058) * 0.9);
    }
    cheese.computeVertexNormals();
    cheese.rotateY(Math.PI / 4 * p);
    g.add(mesh(cheese, mat("#f2b324", 0.45), y + 0.0015));
    y += 0.003;
  }

  if (bacon) {
    for (let s = 0; s < 2; s++) {
      const strip = new THREE.BoxGeometry(0.11, 0.003, 0.022, 24, 1, 2);
      const sp = strip.attributes.position;
      for (let i = 0; i < sp.count; i++) sp.setY(i, sp.getY(i) + Math.sin(sp.getX(i) * 90) * 0.003);
      strip.computeVertexNormals();
      strip.rotateY(s * 0.9 - 0.4);
      g.add(mesh(strip, mat("#8e2f1f", 0.6), y + 0.003 + s * 0.002));
    }
    y += 0.007;
  }

  for (let t = 0; t < 2; t++) {
    const tomato = new THREE.CylinderGeometry(0.03, 0.03, 0.006, 32);
    const m = mesh(tomato, mat("#d23a2b", 0.4), y + 0.003);
    m.position.x = t ? 0.022 : -0.022;
    m.position.z = t ? -0.01 : 0.012;
    g.add(m);
  }
  y += 0.006;

  // Perfil de baixo para cima: assim as faces ficam viradas para fora
  const bunTop = lathe([
    [0, 0], [0.055, 0], [0.06, 0.003], [0.061, 0.01], [0.058, 0.022], [0.05, 0.035],
    [0.038, 0.044], [0.02, 0.049], [0, 0.05],
  ]);
  g.add(mesh(jitter(bunTop, 0.0009), mat("#c27a2f", 0.55), y));

  // gergelim no pão: a altura segue o perfil do pão (interpolado)
  const dome = [[0, 0.05], [0.02, 0.049], [0.038, 0.044], [0.05, 0.035], [0.058, 0.022]];
  const domeHeight = (r) => {
    for (let i = 1; i < dome.length; i++) {
      const [r0, h0] = dome[i - 1], [r1, h1] = dome[i];
      if (r <= r1) return h0 + ((r - r0) / (r1 - r0)) * (h1 - h0);
    }
    return dome[dome.length - 1][1];
  };
  const seeds = scatter(70, () => {
    const s = new THREE.SphereGeometry(0.0022, 6, 4);
    s.scale(1, 0.45, 0.6);
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 0.048;
    const h = domeHeight(r) + 0.0006;
    s.rotateY(range(0, Math.PI));
    s.rotateZ(Math.atan2(r, 0.07) * Math.cos(a));
    s.translate(Math.cos(a) * r, y + h, Math.sin(a) * r);
    return s;
  });
  g.add(mesh(seeds, mat("#f3e6c4", 0.6)));
  return g;
}

function fries() {
  const g = new THREE.Group();
  g.add(plate(0.1));
  // caixinha de papel
  const box = new THREE.CylinderGeometry(0.045, 0.032, 0.085, 4, 1, true);
  box.rotateY(Math.PI / 4);
  box.scale(1.25, 1, 0.75);
  g.add(mesh(box, mat("#c8261f", 0.5, { side: THREE.DoubleSide }), 0.0505));
  const bottom = new THREE.BoxGeometry(0.056, 0.004, 0.034);
  g.add(mesh(bottom, mat("#c8261f", 0.5), 0.01));
  const stripes = new THREE.CylinderGeometry(0.0455, 0.0425, 0.012, 4, 1, true);
  stripes.rotateY(Math.PI / 4);
  stripes.scale(1.25, 1, 0.75);
  g.add(mesh(stripes, mat("#f3c623", 0.5, { side: THREE.DoubleSide }), 0.075));
  const sticks = scatter(46, () => {
    const len = range(0.06, 0.1);
    const f = new THREE.BoxGeometry(0.0075, len, 0.0075);
    f.rotateZ(range(-0.28, 0.28));
    f.rotateX(range(-0.22, 0.22));
    f.translate(range(-0.034, 0.034), 0.05 + len / 2 * 0.9, range(-0.016, 0.016));
    return f;
  });
  g.add(mesh(sticks, mat("#f0c050", 0.75)));
  return g;
}

function pizza() {
  const g = new THREE.Group();
  // tábua de madeira
  const board = new THREE.CylinderGeometry(0.17, 0.17, 0.018, 64);
  g.add(mesh(board, mat("#a8743f", 0.85), 0.009));
  const handle = new THREE.BoxGeometry(0.1, 0.018, 0.045);
  const h = mesh(handle, mat("#a8743f", 0.85), 0.009);
  h.position.x = 0.21;
  g.add(h);
  const y = 0.018;
  const crust = jitter(new THREE.TorusGeometry(0.142, 0.011, 12, 72), 0.0015);
  crust.rotateX(Math.PI / 2);
  g.add(mesh(crust, mat("#d39446", 0.8), y + 0.008));
  g.add(mesh(new THREE.CylinderGeometry(0.143, 0.143, 0.006, 64), mat("#e3ad62", 0.8), y + 0.003));
  g.add(mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.002, 64), mat("#b8321f", 0.6), y + 0.007));
  // queijo derretido em manchas
  const cheese = scatter(30, () => {
    const c = new THREE.CylinderGeometry(range(0.018, 0.032), range(0.02, 0.034), 0.0025, 18);
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 0.11;
    c.translate(Math.cos(a) * r, y + 0.0085 + rand() * 0.001, Math.sin(a) * r);
    return c;
  });
  g.add(mesh(cheese, mat("#f6e2a8", 0.5)));
  const basil = scatter(9, () => {
    const leaf = new THREE.SphereGeometry(0.014, 12, 6);
    leaf.scale(1, 0.12, 0.55);
    leaf.rotateY(rand() * Math.PI);
    const a = rand() * Math.PI * 2;
    const r = range(0.02, 0.1);
    leaf.translate(Math.cos(a) * r, y + 0.0105, Math.sin(a) * r);
    return leaf;
  });
  g.add(mesh(basil, mat("#2f7d32", 0.5)));
  return g;
}

function shake() {
  const g = new THREE.Group();
  const glassProfile = [
    [0, 0], [0.032, 0], [0.034, 0.004], [0.028, 0.01], [0.03, 0.02], [0.04, 0.14], [0.041, 0.142],
  ];
  const glass = lathe(glassProfile);
  g.add(mesh(glass, mat("#e8f2f6", 0.05, { transparent: true, opacity: 0.35, side: THREE.DoubleSide })));
  const fill = lathe([[0, 0.012], [0.026, 0.012], [0.028, 0.02], [0.037, 0.125], [0, 0.125]]);
  g.add(mesh(fill, mat("#e9a3b5", 0.55)));
  // chantili em espiral
  const cream = lathe(
    Array.from({ length: 14 }, (_, i) => {
      const t = i / 13;
      return [0.041 * (1 - t) * (1 + 0.12 * Math.sin(t * 18)), 0.125 + t * 0.05];
    }),
    48,
  );
  g.add(mesh(jitter(cream, 0.002), mat("#fffaf3", 0.6)));
  const cherry = new THREE.SphereGeometry(0.009, 20, 14);
  g.add(mesh(cherry, mat("#b3121c", 0.25), 0.182));
  const straw = new THREE.CylinderGeometry(0.0035, 0.0035, 0.17, 12);
  straw.rotateZ(0.25);
  const s = mesh(straw, mat("#2c6fd1", 0.4), 0.15);
  s.position.x = -0.012;
  g.add(s);
  return g;
}

function onionRings() {
  const g = new THREE.Group();
  g.add(plate(0.11));
  for (let i = 0; i < 6; i++) {
    const ring = jitter(new THREE.TorusGeometry(range(0.026, 0.034), 0.009, 12, 36), 0.0014);
    ring.rotateX(Math.PI / 2 + range(-0.35, 0.35));
    ring.rotateZ(range(-0.3, 0.3));
    const m = mesh(ring, mat("#c98a3a", 0.85), 0.018 + i * 0.011);
    m.position.x = range(-0.03, 0.03);
    m.position.z = range(-0.03, 0.03);
    g.add(m);
  }
  return g;
}

function brownie() {
  const g = new THREE.Group();
  g.add(plate(0.1));
  const cake = jitter(new THREE.BoxGeometry(0.075, 0.035, 0.075, 6, 3, 6), 0.0015);
  g.add(mesh(cake, mat("#3b2116", 0.9), 0.026));
  const scoop = jitter(new THREE.SphereGeometry(0.026, 32, 20), 0.002);
  g.add(mesh(scoop, mat("#fbf3e1", 0.6), 0.068));
  // calda escorrendo
  const sauce = new THREE.SphereGeometry(0.027, 32, 12, 0, Math.PI * 2, 0, 0.9);
  g.add(mesh(sauce, mat("#2a140b", 0.25), 0.07));
  return g;
}

const dishes = {
  "smash-classico": burger(),
  "duplo-bacon": burger({ double: true, bacon: true }),
  "batata-rustica": fries(),
  "pizza-brasa": pizza(),
  "aneis-cebola": onionRings(),
  "milk-shake": shake(),
  brownie: brownie(),
};

const exporter = new GLTFExporter();
for (const [name, group] of Object.entries(dishes)) {
  const scene = new THREE.Scene();
  scene.add(group);
  const glb = await exporter.parseAsync(scene, { binary: true });
  fs.writeFileSync(path.join(OUT, `${name}.glb`), Buffer.from(glb));
  console.log(name, Math.round(Buffer.from(glb).length / 1024), "KB");
}
