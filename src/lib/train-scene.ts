import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { CAR_LENGTH, NOSE_LENGTH, outline, section } from "./train-shape";

export type TrainView = "side" | "front";

export interface TrainScene {
  setRunning(running: boolean): void;
  setBoost(boost: boolean): void;
  setView(view: TrainView): void;
  rotate(yaw: number, pitch: number): void;
  /** Where the pointer is over the scene, from -1 to 1, for a gentle depth effect. */
  look(x: number, y: number): void;
  dispose(): void;
}

const CARS = 5;
const COUPLING = 0.16;
const CRUISE = 22; // scenery units per second
/** The tip of the nose stays here while the world moves past. */
const NOSE_X = 7;

const VIEWS = {
  front: { yaw: 0.82, pitch: 0.1, reach: 13.5, focus: 2.2 },
  side: { yaw: 0.22, pitch: 0.08, reach: 14, focus: 1 },
};

function brandColor(token: string): THREE.Color {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return new THREE.Color("gray");
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  context.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

type Palette = Record<"navy" | "blue" | "green" | "white" | "gray", THREE.Color>;

/** True inside a rectangle with rounded corners. */
function inRounded(x: number, y: number, cx: number, cy: number, w: number, h: number, r: number) {
  const dx = Math.max(Math.abs(x - cx) - (w / 2 - r), 0);
  const dy = Math.max(Math.abs(y - cy) - (h / 2 - r), 0);
  return dx * dx + dy * dy <= r * r;
}

/** The paint of one car at a place on its skin. `x` is measured back from the car's front. */
function livery(colors: Palette, head: boolean, x: number, y: number, z: number) {
  const shape = section(head ? x : NOSE_LENGTH);
  if (head) {
    // Windscreen: a swept glass canopy on top of the nose.
    const u = (x - 3.1) / 1.25;
    const high = (y - shape.bottom) / (shape.top - shape.bottom);
    if (u * u + ((1 - high) / 0.36) ** 2 < 1) return colors.navy;
    // Headlights: two slim lamps low on the snout.
    if (inRounded(x, y, 0.95, shape.bottom + 0.3, 0.7, 0.07, 0.035) && Math.abs(z) > 0.1) {
      return colors.green;
    }
  }
  // The stripe sweeps down to the tip of the nose.
  const sweep = head ? Math.min(1, x / 6) ** 0.8 : 1;
  const stripe = 0.72 + 0.3 * sweep;
  if (Math.abs(y - stripe) < 0.085) return colors.blue;
  if (Math.abs(y - (stripe - 0.17)) < 0.028) return colors.green;
  if (y < 0.66) return colors.gray;
  // A dark window band with separate panes.
  const start = head ? 4.6 : 0.95;
  const end = CAR_LENGTH - 0.95;
  if (x > start && x < end && Math.abs(y - 1.5) < 0.23) {
    const pane = ((x - start) % 0.66) - 0.33;
    return inRounded(pane, y, 0, 1.5, 0.55, 0.34, 0.09)
      ? colors.navy
      : colors.navy.clone().lerp(colors.blue, 0.12);
  }
  // Door seams.
  const door = CAR_LENGTH - 0.5;
  if (y < 1.85 && Math.abs(Math.abs(x - door) - 0.24) < 0.012) return colors.gray;
  return colors.white;
}

function paint(colors: Palette, head: boolean) {
  const width = 1024;
  const height = 512;
  const data = new Uint8Array(width * height * 4);
  const srgb = new THREE.Color();
  for (let row = 0; row < height; row++) {
    const angle = ((row + 0.5) / height) * Math.PI * 2;
    for (let column = 0; column < width; column++) {
      const x = ((column + 0.5) / width) * CAR_LENGTH;
      const { y, z } = outline(section(head ? x : NOSE_LENGTH), angle);
      srgb.copy(livery(colors, head, x, y, z)).convertLinearToSRGB();
      data.set([srgb.r * 255, srgb.g * 255, srgb.b * 255, 255], (row * width + column) * 4);
    }
  }
  const texture = new THREE.DataTexture(data, width, height);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** The skin of one car, lofted from its cross-sections. Its front is at x = 0 and it runs to -x. */
function shell(head: boolean) {
  const along = 140;
  const around = 96;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= along; i++) {
    // Put more rings near the tip, where the shape changes fastest.
    const t = head ? (i / along) ** 1.4 : i / along;
    const x = t * CAR_LENGTH;
    const ring = section(head ? x : NOSE_LENGTH);
    for (let j = 0; j <= around; j++) {
      const { y, z } = outline(ring, (j / around) * Math.PI * 2);
      positions.push(-x, y, z);
      uvs.push(t, j / around);
    }
  }
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j;
      const b = a + around + 1;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Draws a high-speed train that fills `host`. Throws when the browser has no WebGL. */
export function createTrainScene(host: HTMLElement): TrainScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.display = "block";
  host.append(renderer.domElement);

  const colors: Palette = {
    navy: brandColor("--navy"),
    blue: brandColor("--primary"),
    green: brandColor("--success"),
    white: brandColor("--card"),
    gray: brandColor("--secondary"),
  };

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(colors.navy, 30, 85);
  const generator = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const reflections = generator.fromScene(room, 0.04);
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.55;
  generator.dispose();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 200);
  const sun = new THREE.DirectionalLight(colors.white, 1.6);
  sun.position.set(12, 14, 10);
  const rim = new THREE.DirectionalLight(colors.blue, 2.5);
  rim.position.set(-8, 4, -10);
  scene.add(sun, rim, new THREE.HemisphereLight(colors.white, colors.navy, 0.5));

  const solid = (color: THREE.Color, roughness = 0.6, metalness = 0.3) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const light = (color: THREE.Color) => new THREE.MeshBasicMaterial({ color });
  const dark = solid(colors.navy.clone().multiplyScalar(0.6), 0.5, 0.6);
  const metal = solid(colors.gray.clone().multiplyScalar(0.5), 0.35, 0.9);

  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
  ) => {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

  // The train.
  const train = new THREE.Group();
  scene.add(train);
  const textures = [paint(colors, true), paint(colors, false)];
  const skins = textures.map(
    (map) =>
      new THREE.MeshPhysicalMaterial({
        map,
        roughness: 0.28,
        metalness: 0.15,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        side: THREE.DoubleSide,
      }),
  );
  const shells = [shell(true), shell(false)];
  const wheel = new THREE.CylinderGeometry(0.24, 0.24, 0.1, 24);
  wheel.rotateX(Math.PI / 2);
  const wheels: THREE.Mesh[] = [];
  for (let i = 0; i < CARS; i++) {
    const head = i === 0;
    const car = new THREE.Group();
    car.position.x = NOSE_X - i * (CAR_LENGTH + COUPLING);
    train.add(car);
    add(shells[head ? 0 : 1]!, skins[head ? 0 : 1]!, 0, 0, 0, car);
    // Gangway between cars, and the wall that closes the rear of this one.
    add(box(COUPLING + 0.1, 1.7, 1.45), dark, -CAR_LENGTH - COUPLING / 2, 1.34, 0, car);
    for (const x of head ? [-2.6, -5.8] : [-1.3, -5.7]) {
      add(box(1.5, 0.2, 1.3), dark, x, 0.36, 0, car);
      for (const dx of [-0.45, 0.45]) {
        for (const z of [-0.6, 0.6]) {
          const item = add(wheel, dark, x + dx, 0.24, z, car);
          add(box(0.2, 0.05, 0.11), metal, 0, 0, 0, item);
          wheels.push(item);
        }
      }
    }
    if (i === 2) {
      // Pantograph reaching up to the power line.
      add(box(1.1, 0.08, 0.7), metal, -3.5, 2.34, 0, car);
      add(box(0.07, 1.1, 0.07), metal, -3.75, 2.75, 0, car).rotation.z = -0.55;
      add(box(0.07, 1, 0.07), metal, -3.7, 3.45, 0, car).rotation.z = 0.5;
      add(box(0.1, 0.06, 1.3), metal, -3.95, 3.9, 0, car);
    }
  }

  // The viaduct and the track.
  add(box(220, 0.5, 4.4), solid(colors.navy.clone().lerp(colors.gray, 0.12)), 0, -0.34, 0);
  add(box(220, 0.06, 0.05), light(colors.blue), 0, -0.16, 2.22);
  add(box(220, 0.03, 0.05), light(colors.green), 0, -0.52, 2.22);
  for (const z of [-0.6, 0.6]) add(box(220, 0.08, 0.08), metal, 0, -0.04, z);
  add(box(220, 0.02, 0.02), metal, 0, 3.94, 0);

  // Everything below slides backwards and wraps round to create speed.
  const movers: { item: THREE.Object3D; speed: number; span: number }[] = [];
  const move = (item: THREE.Object3D, speed: number, span: number) =>
    movers.push({ item, speed, span });
  const random = (() => {
    let seed = 7;
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  })();

  const sleeper = box(0.22, 0.05, 1.8);
  for (let x = -60; x < 60; x += 0.75) move(add(sleeper, dark, x, -0.08, 0), 1, 120);
  const steel = solid(colors.gray.clone().multiplyScalar(0.3), 0.5, 0.7);
  for (let x = -60; x < 60; x += 15) {
    const mast = new THREE.Group();
    mast.position.x = x;
    scene.add(mast);
    add(box(0.14, 4.8, 0.14), steel, 0, 2, -1.9, mast);
    add(box(0.08, 0.08, 2), steel, 0, 4.25, -0.95, mast);
    add(box(0.9, 7, 1.8), solid(colors.navy.clone().lerp(colors.gray, 0.08)), 0, -4, 0, mast);
    move(mast, 1, 120);
  }
  // A night city in two layers; the far one moves more slowly.
  const tower = box(1, 1, 1);
  const towerLook = solid(colors.navy.clone().lerp(colors.blue, 0.07), 0.9, 0);
  const lamps = [light(colors.blue), light(colors.green), light(colors.gray)];
  for (const [z, speed, count] of [
    [-16, 0.22, 46],
    [-30, 0.09, 40],
  ] as const) {
    for (let i = 0; i < count; i++) {
      const building = new THREE.Group();
      const w = 1.2 + random() * 2.2;
      const h = 2 + random() * (z < -20 ? 11 : 6);
      building.position.set(-70 + (i / count) * 140 + random() * 2, -5, z - random() * 5);
      scene.add(building);
      add(tower, towerLook, 0, h / 2, 0, building).scale.set(w, h, 1.5);
      for (let n = 0; n < h * 1.4; n++) {
        add(
          tower,
          lamps[Math.floor(random() * lamps.length)]!,
          (random() - 0.5) * (w - 0.3),
          0.5 + random() * (h - 1),
          0.78,
          building,
        ).scale.set(0.12, 0.08, 0.02);
      }
      move(building, speed, 140);
    }
  }
  // Speed lines close to the camera.
  const streak = box(1, 0.012, 0.012);
  const streaks = [colors.blue, colors.green].map(
    (color) =>
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false }),
  );
  for (let i = 0; i < 26; i++) {
    const line = add(
      streak,
      streaks[i % 2]!,
      -40 + random() * 80,
      -1.5 + random() * 6,
      2.6 + random() * 2,
    );
    line.scale.x = 0.8 + random() * 2.6;
    if (line.position.y > -0.2 && line.position.y < 3) line.position.z = -3 - random() * 6;
    move(line, 1.7, 80);
  }

  let running = true;
  let boost = false;
  let view: TrainView = "side";
  let turnX = 0;
  let turnY = 0;
  const pointer = { x: 0, y: 0 };
  let speed = 1;
  let clock = 0;
  let aspect = 1;
  // The train glides in from the left when the page opens.
  let arrival = 0;
  const now = {
    yaw: VIEWS.side.yaw,
    pitch: VIEWS.side.pitch,
    reach: VIEWS.side.reach,
    focus: VIEWS.side.focus,
  };

  const draw = (seconds: number, elapsed = seconds) => {
    const goal = VIEWS[view];
    const glide = seconds === 0 ? 1 : Math.min(1, seconds * 3);
    speed += ((running ? (boost ? 2.4 : 1) : 0) - speed) * Math.min(1, seconds * 2);
    clock += seconds * speed;
    const step = CRUISE * speed * seconds;
    for (const { item, speed: share, span } of movers) {
      item.position.x -= step * share;
      if (item.position.x < -span / 2) item.position.x += span;
    }
    for (const item of wheels) item.rotation.z -= step / 0.24;
    // Real time, so that a slow device never leaves the train half way in.
    arrival = Math.min(1, arrival + elapsed / 2.4);
    train.position.x = -34 * (1 - arrival) ** 3;
    train.position.y = Math.sin(clock * 11) * 0.006 * speed;

    now.yaw += (goal.yaw + turnX - now.yaw) * glide;
    now.pitch += (goal.pitch + turnY - now.pitch) * glide;
    now.reach += (goal.reach - now.reach) * glide;
    now.focus += (goal.focus - now.focus) * glide;
    // On narrow screens, stand back and aim at the nose so the front stays in view.
    const narrow = Math.max(0, 1.9 - aspect);
    const reach = now.reach * (1 + narrow * 0.55);
    const focus = now.focus + narrow * 2.6;
    const yaw = now.yaw + pointer.x * 0.07;
    const pitch = now.pitch - pointer.y * 0.04;
    camera.position.set(
      focus + Math.sin(yaw) * Math.cos(pitch) * reach,
      1.3 + Math.sin(pitch) * reach,
      Math.cos(yaw) * Math.cos(pitch) * reach,
    );
    camera.lookAt(focus, 1.25, 0);
    renderer.render(scene, camera);
  };

  let last = 0;
  const tick = (time: number) => {
    const elapsed = last ? (time - last) / 1000 : 0.016;
    last = time;
    draw(Math.min(elapsed, 0.05), elapsed);
  };
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    aspect = width / height;
    renderer.setSize(width, height);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    draw(0);
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  const views = new IntersectionObserver(([entry]) => {
    last = 0;
    renderer.setAnimationLoop(entry?.isIntersecting ? tick : null);
  });
  views.observe(host);

  return {
    setRunning(value) {
      running = value;
      if (!value) arrival = 1;
    },
    setBoost(value) {
      boost = value;
    },
    setView(value) {
      view = value;
      turnX = turnY = 0;
    },
    rotate(dYaw, dPitch) {
      turnX = THREE.MathUtils.clamp(turnX + dYaw, -0.7, 0.45);
      turnY = THREE.MathUtils.clamp(turnY + dPitch, -0.08, 0.35);
    },
    look(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      sizes.disconnect();
      views.disconnect();
      scene.traverse((item) => {
        if (item instanceof THREE.Mesh) {
          item.geometry.dispose();
          for (const used of [item.material].flat()) used.dispose();
        }
      });
      for (const texture of textures) texture.dispose();
      reflections.dispose();
      room.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
