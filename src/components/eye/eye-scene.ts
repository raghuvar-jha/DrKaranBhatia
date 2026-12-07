import {
  ACESFilmicToneMapping,
  AmbientLight,
  DoubleSide,
  DirectionalLight,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TorusGeometry,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  createEyeTexture,
  IRIS_EXTENT,
  PUPIL_EXTENT,
  type IrisColors,
} from "./eye-texture";

/** On the z axis, facing the eye, with a square picture. */
const CAMERA = { fov: 30, distance: 4.4 };

export type EyeSceneOptions = {
  /** Smaller texture, fewer polygons and a lower pixel ratio. */
  mobile?: boolean;
  iris?: IrisColors;
  /** Without them, the eye blinks by squashing flat. */
  lids?: LidColors;
};

export type LidColors = {
  skin: number;
  /** The line where the lids meet. */
  edge: number;
};

export const SKIN_LIDS: LidColors = { skin: 0xe8c9b5, edge: 0x6f4a3c };
export const TEAL_LIDS: LidColors = { skin: 0xd5eef0, edge: 0x1a9ba8 };

export type EyeScene = ReturnType<typeof buildEyeScene>;

/** Pupil size range: 1 is the resting size. */
export const PUPIL_MIN = 0.8;
export const PUPIL_MAX = 1.2;

/**
 * Builds the eye on a canvas, sized to the canvas's CSS box. Nothing is drawn
 * until `renderer.render(scene, camera)` is called.
 *
 * `gaze.rotation.y` is the yaw (positive looks to the viewer's right) and
 * `gaze.rotation.x` the pitch (positive looks down).
 */
export function buildEyeScene(
  canvas: HTMLCanvasElement,
  { mobile = false, iris, lids }: EyeSceneOptions = {},
) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, 0.03);
  scene.environment = environment.texture;
  // Only needed to bake the environment map.
  room.dispose();
  pmrem.dispose();

  const camera = new PerspectiveCamera(CAMERA.fov, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA.distance);

  // `gaze` turns the eye. Inside it, `eye` points the textured pole (+Y), where
  // the iris is, at the camera (+Z).
  const body = new Group(); // gets squashed when there are no lids
  const gaze = new Group();
  const eye = new Group();
  eye.rotation.x = Math.PI / 2;
  gaze.add(eye);
  body.add(gaze);
  scene.add(body);

  const pupil = { value: 1 };
  const texture = createEyeTexture({ size: mobile ? 1024 : 2048, iris });
  const ball = new Mesh(
    new SphereGeometry(1, ...(mobile ? [64, 64] : [96, 96])),
    createEyeballMaterial(texture, pupil),
  );
  ball.rotation.y = Math.PI; // hides the texture seam at the back
  eye.add(ball);

  // Clear bulging cap that meets the eyeball at the limbus.
  const cornea = new Mesh(
    new SphereGeometry(
      0.65,
      ...(mobile ? [64, 32] : [96, 48]),
      0,
      Math.PI * 2,
      0,
      0.878,
    ),
    new MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.07,
      roughness: 0,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0,
      ior: 1.376,
      specularIntensity: 1,
      envMapIntensity: 3,
      depthWrite: false,
    }),
  );
  cornea.position.y = 0.451;
  eye.add(cornea);

  const eyelids = lids && createEyelids(lids, environment.texture, mobile);
  if (eyelids) scene.add(eyelids.group);

  const key = new DirectionalLight(0xffffff, 1.4);
  key.position.set(-2, 3, 4);
  const rim = new DirectionalLight(0x9fe3e8, 1.2);
  rim.position.set(3, -1, -2);
  scene.add(key, rim, new AmbientLight(0xffffff, 0.25));

  /** Call when the canvas's CSS size changes. */
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();

  /** 1 is the resting size; clamped to PUPIL_MIN–PUPIL_MAX. */
  function setPupil(size: number) {
    pupil.value = Math.min(PUPIL_MAX, Math.max(PUPIL_MIN, size));
  }

  /** 0 is open and 1 is shut. `squash` forces the simpler blink. */
  function setLid(amount: number, squash = false) {
    const useLids = eyelids && !squash;
    eyelids?.close(useLids ? amount : 0);
    body.scale.y = useLids ? 1 : 1 - 0.92 * amount;
  }
  setLid(0);

  function dispose() {
    for (const mesh of [ball, cornea]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    eyelids?.dispose();
    texture.dispose();
    environment.dispose();
    renderer.dispose();
  }

  return { renderer, scene, camera, gaze, setPupil, setLid, resize, dispose };
}

/**
 * Two half spheres around the eyeball, hinged at its left and right, like a
 * visor. Open, they're both behind it.
 */
function createEyelids(
  { skin, edge }: LidColors,
  envMap: Texture,
  mobile: boolean,
) {
  /** Tilts the line where they meet, so that it's below the middle. */
  const MEET = 0.25;
  const HIDDEN = Math.PI / 2;

  const segments = mobile ? 32 : 48;
  const half = [segments, segments / 2, 0, Math.PI * 2] as const;
  const upper = new SphereGeometry(1, ...half, 0, Math.PI / 2);
  const lower = new SphereGeometry(1, ...half, Math.PI / 2, Math.PI / 2);
  const rim = new TorusGeometry(1, 0.012, 8, segments, Math.PI);
  rim.rotateX(Math.PI / 2); // along the front edge of a lid

  const skinMaterial = new MeshStandardMaterial({
    color: skin,
    roughness: 0.8,
    // Set here because the scene's own map ignores envMapIntensity, and at full
    // strength it washes the colour out.
    envMap,
    envMapIntensity: 0.45,
    side: DoubleSide,
  });
  const edgeMaterial = new MeshStandardMaterial({
    color: edge,
    roughness: 0.8,
  });

  const top = new Group();
  top.add(new Mesh(upper, skinMaterial), new Mesh(rim, edgeMaterial));
  const bottom = new Mesh(lower, skinMaterial);
  const group = new Group();
  group.add(top, bottom);

  function close(amount: number) {
    group.visible = amount > 0;
    top.rotation.x = -HIDDEN + (HIDDEN + MEET) * amount;
    bottom.rotation.x = HIDDEN + (MEET - HIDDEN) * amount;
    // Barely wider than the eyeball, but deep enough to clear the cornea.
    const width = 1 + 0.03 * amount;
    group.scale.set(width, width, 1.16);
  }

  function dispose() {
    for (const part of [upper, lower, rim, skinMaterial, edgeMaterial]) {
      part.dispose();
    }
  }

  return { group, close, dispose };
}

/**
 * The pupil is part of the texture. To resize it, the shader slides the texture
 * lookup along the line from the pole: the pupil grows or shrinks and the iris
 * stretches to fill the rest, as in a real eye. At 1 the texture is untouched.
 */
function createEyeballMaterial(
  map: ReturnType<typeof createEyeTexture>,
  pupil: { value: number },
) {
  const material = new MeshPhysicalMaterial({
    map,
    roughness: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.55,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPupil = pupil;
    shader.fragmentShader =
      /* glsl */ `
        uniform float uPupil;

        vec2 eyeUv(vec2 uv) {
          const float PUPIL = ${PUPIL_EXTENT};
          const float IRIS = ${IRIS_EXTENT};
          float fromPole = 1.0 - uv.y;
          float edge = PUPIL * uPupil;
          if (fromPole < edge) {
            fromPole /= uPupil;
          } else if (fromPole < IRIS) {
            fromPole = mix(PUPIL, IRIS, (fromPole - edge) / (IRIS - edge));
          }
          return vec2(uv.x, 1.0 - fromPole);
        }
      ` +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        /* glsl */ `
          vec4 sampledDiffuseColor = texture2D(map, eyeUv(vMapUv));
          diffuseColor *= sampledDiffuseColor;
        `,
      );
  };

  return material;
}
