// Reference prototype used to render the approved design (docs/reference/home-desktop-hero.jpg).
// Vanilla three.js, served with an import map. Port to TypeScript per SPEC.md §8 / PROMPTS.md E1.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// ---------- procedural eyeball texture (equirectangular, iris at top pole) ----------
function makeEyeTexture() {
  const W = 2048, H = 1024;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");

  // sclera: white near front, warmer/greyer toward the back
  const sg = g.createLinearGradient(0, 0, 0, H);
  sg.addColorStop(0.0, "#ffffff");
  sg.addColorStop(0.35, "#fbfaf8");
  sg.addColorStop(0.6, "#f1e9e6");
  sg.addColorStop(1.0, "#d9c2bf");
  g.fillStyle = sg; g.fillRect(0, 0, W, H);

  // faint blood vessels creeping from the back toward the limbus
  const rnd = mulberry(7);
  for (let i = 0; i < 70; i++) {
    let x = rnd() * W, y = H * (0.55 + rnd() * 0.45);
    const len = 30 + rnd() * 40;
    g.beginPath(); g.moveTo(x, y);
    let w = 1.6 + rnd() * 1.6;
    for (let s = 0; s < len; s++) {
      x += (rnd() - 0.5) * 14; y -= 6 + rnd() * 6;
      g.lineTo(x, y);
      if (y < H * 0.24) break;
    }
    g.strokeStyle = `rgba(${170 + rnd() * 40},${40 + rnd() * 30},${45 + rnd() * 25},${0.10 + rnd() * 0.18})`;
    g.lineWidth = w; g.lineCap = "round"; g.stroke();
  }

  // iris occupies top ~0.165 of texture (≈30° from pole); pupil ≈ 0.055
  const PUPIL = H * 0.058, IRIS = H * 0.168;

  // limbal shadow blending into sclera
  const lg = g.createLinearGradient(0, IRIS - 4, 0, IRIS + 34);
  lg.addColorStop(0, "rgba(10,40,55,0.55)");
  lg.addColorStop(1, "rgba(10,40,55,0)");
  g.fillStyle = lg; g.fillRect(0, IRIS - 4, W, 38);

  // iris base gradient (amber collarette → teal → deep navy limbus)
  const ig = g.createLinearGradient(0, PUPIL, 0, IRIS);
  ig.addColorStop(0.0, "#7a5a22");
  ig.addColorStop(0.16, "#b08a3a");
  ig.addColorStop(0.30, "#3e9fa5");
  ig.addColorStop(0.62, "#1f7f8d");
  ig.addColorStop(0.88, "#14506a");
  ig.addColorStop(1.0, "#0b2a3f");
  g.fillStyle = ig; g.fillRect(0, PUPIL, W, IRIS - PUPIL);

  // radial fibres = vertical streaks in equirect space
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * W;
    const y0 = PUPIL + rnd() * (IRIS - PUPIL) * 0.3;
    const y1 = y0 + (IRIS - PUPIL) * (0.25 + rnd() * 0.7);
    const light = rnd() > 0.5;
    g.strokeStyle = light
      ? `rgba(${150 + rnd() * 90},${210 + rnd() * 45},${210 + rnd() * 45},${0.08 + rnd() * 0.22})`
      : `rgba(5,30,45,${0.10 + rnd() * 0.25})`;
    g.lineWidth = 0.8 + rnd() * 2.2;
    g.beginPath(); g.moveTo(x, y0);
    g.bezierCurveTo(x + (rnd() - .5) * 10, y0 + (y1 - y0) * .3, x + (rnd() - .5) * 10, y0 + (y1 - y0) * .7, x + (rnd() - .5) * 6, Math.min(y1, IRIS));
    g.stroke();
  }
  // crypts
  for (let i = 0; i < 160; i++) {
    const x = rnd() * W, y = PUPIL + (IRIS - PUPIL) * (0.25 + rnd() * 0.5);
    g.fillStyle = `rgba(6,35,50,${0.15 + rnd() * 0.25})`;
    g.beginPath(); g.ellipse(x, y, 2 + rnd() * 6, 4 + rnd() * 9, 0, 0, Math.PI * 2); g.fill();
  }
  // golden collarette ring
  const cg = g.createLinearGradient(0, PUPIL, 0, PUPIL + 34);
  cg.addColorStop(0, "rgba(214,160,70,0.85)");
  cg.addColorStop(1, "rgba(214,160,70,0)");
  g.fillStyle = cg; g.fillRect(0, PUPIL, W, 34);

  // pupil
  const pg = g.createLinearGradient(0, 0, 0, PUPIL + 5);
  pg.addColorStop(0, "#020406"); pg.addColorStop(0.92, "#05080b"); pg.addColorStop(1, "rgba(5,8,11,0)");
  g.fillStyle = pg; g.fillRect(0, 0, W, PUPIL + 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- scene ----------
export function mountEye(container, { lookX = 0.32, lookY = -0.06 } = {}) {
  const size = container.clientWidth;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(2);
  renderer.setSize(size, size);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 4.4);

  const R = 1;
  const gaze = new THREE.Group();            // rotates to follow cursor
  const eye = new THREE.Group();             // pole (+Y) → faces camera (+Z)
  eye.rotation.x = Math.PI / 2;
  gaze.add(eye); scene.add(gaze);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(R, 128, 128),
    new THREE.MeshPhysicalMaterial({ map: makeEyeTexture(), roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.55 })
  );
  ball.rotation.y = Math.PI; // hide texture seam at the back
  eye.add(ball);

  // cornea: clear bulging cap that meets the limbus
  const rc = 0.65 * R, cy = 0.451 * R, theta = 0.878;
  const cornea = new THREE.Mesh(
    new THREE.SphereGeometry(rc, 96, 48, 0, Math.PI * 2, 0, theta),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.0, metalness: 0, clearcoat: 1, clearcoatRoughness: 0, ior: 1.376, specularIntensity: 1, envMapIntensity: 3, depthWrite: false })
  );
  cornea.position.y = cy;
  eye.add(cornea);

  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fe3e8, 1.2); rim.position.set(3, -1, -2); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  const target = { x: lookX, y: lookY };
  gaze.rotation.set(-lookY, lookX, 0);

  // cursor follow (used in the real build; harmless in screenshot)
  window.addEventListener("pointermove", (e) => {
    const r = container.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
    const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
    target.x = THREE.MathUtils.clamp(dx * 1.4, -0.55, 0.55);
    target.y = THREE.MathUtils.clamp(dy * 1.4, -0.4, 0.4);
  });
  function tick() {
    gaze.rotation.y += (target.x - gaze.rotation.y) * 0.08;
    gaze.rotation.x += (target.y - gaze.rotation.x) * 0.08;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
  return renderer;
}