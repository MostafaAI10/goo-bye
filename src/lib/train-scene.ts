import * as THREE from "three";

import { trackLength, trackPoint, type Track } from "./track";

const TRACK: Track = { straight: 8, radius: 3.6 };
const LENGTH = trackLength(TRACK);
const CRUISE = 3.2; // units per second
const DWELL = 2; // seconds spent at a station
const CAR_GAP = 2.45;

export const STATIONS = [
  { name: "Central", at: TRACK.straight / 2 },
  { name: "Riverside", at: TRACK.straight * 1.5 + Math.PI * TRACK.radius },
] as const;

export interface TrainStatus {
  station: string;
  stopped: boolean;
}

export interface TrainScene {
  setRunning(running: boolean): void;
  setFollow(follow: boolean): void;
  rotate(yaw: number, pitch: number): void;
  dispose(): void;
}

/** Reads a brand token from the stylesheet, so the 3D colours follow the same palette as the page. */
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

/** Draws the animated train into `host`. Throws when the browser has no WebGL. */
export function createTrainScene(
  host: HTMLElement,
  onStatus: (status: TrainStatus) => void,
): TrainScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.domElement.style.display = "block";
  host.append(renderer.domElement);

  const colors = {
    navy: brandColor("--navy"),
    blue: brandColor("--primary"),
    green: brandColor("--success"),
    gray: brandColor("--secondary"),
    steel: brandColor("--input"),
    white: brandColor("--card"),
  };
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const material = (name: keyof typeof colors, glow = 0) => {
    const key = `${name}-${glow}`;
    let found = materials.get(key);
    if (!found) {
      found = new THREE.MeshStandardMaterial({
        color: colors[name],
        emissive: colors[name],
        emissiveIntensity: glow,
        roughness: 0.45,
        metalness: 0.15,
      });
      materials.set(key, found);
    }
    return found;
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(colors.white, colors.blue, 1.6));
  const sun = new THREE.DirectionalLight(colors.white, 2);
  sun.position.set(5, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9 });
  scene.add(sun);

  const mesh = (
    geometry: THREE.BufferGeometry,
    look: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: THREE.Object3D = scene,
  ) => {
    const item = new THREE.Mesh(geometry, look);
    item.position.set(x, y, z);
    item.castShadow = true;
    item.receiveShadow = true;
    parent.add(item);
    return item;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  /** A box with rounded corners when seen from the side. */
  const rounded = (length: number, height: number, width: number, front: number, back: number) => {
    const shape = new THREE.Shape();
    const l = length / 2;
    shape.moveTo(-l + back, 0);
    shape.lineTo(l - 0.12, 0);
    shape.quadraticCurveTo(l, 0, l, 0.12);
    shape.quadraticCurveTo(l, height, l - front, height);
    shape.lineTo(-l + back, height);
    shape.quadraticCurveTo(-l, height, -l, height - back);
    shape.lineTo(-l, back);
    shape.quadraticCurveTo(-l, 0, -l + back, 0);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: width - 0.12,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelOffset: -0.06,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geometry.translate(0, 0, -(width - 0.12) / 2);
    return geometry;
  };

  // Ground: a soft round platform under the whole line.
  const ground = mesh(
    new THREE.CylinderGeometry(9.2, 9.2, 0.2, 96),
    new THREE.MeshStandardMaterial({ color: colors.navy.clone().lerp(colors.blue, 0.18) }),
    0,
    -0.2,
  );
  ground.castShadow = false;
  ground.scale.z = 0.72;
  const rim = mesh(new THREE.TorusGeometry(9.2, 0.03, 8, 128), material("blue", 0.8), 0, -0.1);
  rim.rotation.x = Math.PI / 2;
  rim.scale.y = 0.72; // the ring is turned flat, so its y axis is the depth

  // Rails and sleepers.
  for (const offset of [-0.3, 0.3]) {
    const radius = TRACK.radius + offset;
    const railTrack = { straight: TRACK.straight, radius };
    const points = Array.from({ length: 240 }, (_, i) => {
      const p = trackPoint(railTrack, (i / 240) * trackLength(railTrack));
      return new THREE.Vector3(p.x, 0.06, p.z);
    });
    const curve = new THREE.CatmullRomCurve3(points, true);
    mesh(new THREE.TubeGeometry(curve, 320, 0.045, 6, true), material("steel"));
  }
  const sleeperCount = Math.floor(LENGTH / 0.45);
  const sleepers = new THREE.InstancedMesh(box(0.14, 0.05, 0.9), material("gray"), sleeperCount);
  sleepers.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const place = (object: THREE.Object3D, distance: number) => {
    const a = trackPoint(TRACK, distance - 0.6);
    const b = trackPoint(TRACK, distance + 0.6);
    object.position.set((a.x + b.x) / 2, object.position.y, (a.z + b.z) / 2);
    object.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x);
  };
  for (let i = 0; i < sleeperCount; i++) {
    dummy.position.y = 0;
    place(dummy, (i / sleeperCount) * LENGTH);
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);
  }
  scene.add(sleepers);

  // Stations: a platform, a green roof and two lamps, outside the track.
  for (const station of STATIONS) {
    const p = trackPoint(TRACK, station.at);
    const side = Math.sign(p.z);
    const group = new THREE.Group();
    group.position.set(p.x, 0, p.z + side * 1.25);
    scene.add(group);
    mesh(box(3.6, 0.22, 1), material("gray"), 0, 0.05, 0, group);
    for (const x of [-1.1, 1.1]) {
      if (side < 0) mesh(box(0.1, 1.2, 0.1), material("steel"), x, 0.7, -0.2, group);
      mesh(new THREE.SphereGeometry(0.11, 16, 16), material("green", 1.2), x * 1.5, 1, 0, group);
      mesh(box(0.05, 0.8, 0.05), material("steel"), x * 1.5, 0.5, 0, group);
    }
    // The front station stays open so its roof never hides the train.
    if (side < 0) mesh(box(2.8, 0.12, 0.9), material("green"), 0, 1.36, -0.1, group);
    else mesh(box(1.2, 0.3, 0.08), material("green"), 0, 0.5, 0.42, group);
  }

  // Trees inside the loop.
  const trees: [number, number, number][] = [
    [-4.6, 0.6, 1],
    [-3.6, -1, 0.75],
    [-1, 0.4, 0.6],
    [1.4, -0.8, 1.1],
    [3.8, 0.7, 0.8],
    [4.8, -0.6, 0.65],
  ];
  for (const [x, z, size] of trees) {
    mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.4, 8), material("steel"), x, 0.1, z);
    mesh(
      new THREE.ConeGeometry(0.45 * size, 1.2 * size, 12),
      material("green"),
      x,
      0.3 + 0.6 * size,
      z,
    );
  }

  // The train: one locomotive and two carriages. Each faces +x.
  const wheels: THREE.Mesh[] = [];
  const wheelGeometry = new THREE.CylinderGeometry(0.17, 0.17, 0.08, 18);
  wheelGeometry.rotateX(Math.PI / 2);
  const makeCar = (engine: boolean) => {
    const car = new THREE.Group();
    scene.add(car);
    mesh(box(2.1, 0.14, 0.66), material("navy"), 0, 0.34, 0, car);
    mesh(
      rounded(2.2, 0.92, 0.82, engine ? 0.9 : 0.16, 0.16),
      material(engine ? "blue" : "white"),
      0,
      0.4,
      0,
      car,
    );
    mesh(
      box(engine ? 1.7 : 2.14, 0.09, 0.85),
      material(engine ? "green" : "blue"),
      engine ? -0.2 : 0,
      0.64,
      0,
      car,
    );
    mesh(box(1.4, 0.09, 0.5), material("steel"), -0.2, 1.34, 0, car);
    for (const x of engine ? [-0.75, -0.25, 0.25] : [-0.75, -0.25, 0.25, 0.75]) {
      mesh(box(0.34, 0.3, 0.85), material("navy", 0.15), x, 0.96, 0, car);
    }
    if (engine) {
      mesh(box(0.26, 0.28, 0.66), material("navy", 0.15), 0.72, 0.98, 0, car);
      for (const z of [-0.24, 0.24]) {
        mesh(new THREE.SphereGeometry(0.07, 12, 12), material("white", 1.5), 1.08, 0.56, z, car);
      }
    }
    for (const x of [-0.75, -0.35, 0.35, 0.75]) {
      for (const z of [-0.36, 0.36]) {
        const wheel = mesh(wheelGeometry, material("steel"), x, 0.23, z, car);
        mesh(box(0.22, 0.05, 0.09), material("navy"), 0, 0, 0, wheel);
        wheels.push(wheel);
      }
    }
    return car;
  };
  const cars = [makeCar(true), makeCar(false), makeCar(false)];

  let running = true;
  let follow = false;
  let yaw = 0;
  let pitch = 0.6;
  let distance: number = STATIONS[0].at - 3;
  let next = 0;
  let waiting = 0;
  let reported = "";
  const target = new THREE.Vector3();
  const look = new THREE.Vector3();
  let aspect = 1;

  const report = (station: string, stopped: boolean) => {
    const key = `${station}-${stopped}`;
    if (key === reported) return;
    reported = key;
    onStatus({ station, stopped });
  };

  const move = (seconds: number) => {
    if (waiting > 0) {
      waiting -= seconds;
      if (waiting <= 0) next = (next + 1) % STATIONS.length;
      return;
    }
    const station = STATIONS[next] ?? STATIONS[0];
    const ahead = (station.at - distance + LENGTH) % LENGTH;
    // Slow down on the way into a station and pull away gently.
    const behind = LENGTH / 2 - ahead;
    const ease = Math.min(1, 0.12 + ahead / 3, 0.25 + Math.max(behind, 0) / 3);
    const step = Math.min(CRUISE * ease * seconds, ahead);
    distance = (distance + step) % LENGTH;
    for (const wheel of wheels) wheel.rotation.z -= step / 0.17;
    if (ahead - step < 0.001) waiting = DWELL;
  };

  const draw = (seconds: number) => {
    if (running) move(seconds);
    report((STATIONS[next] ?? STATIONS[0]).name, waiting > 0);
    cars.forEach((car, i) => place(car, distance - i * CAR_GAP));

    const engine = cars[1] ?? scene;
    // Stand further back on narrow screens so the whole line stays in view.
    const reach = follow ? 9 : Math.max(19, 29 / Math.max(aspect, 0.8));
    const centre = follow ? engine.position : new THREE.Vector3(0, 0, 0.4);
    target.set(
      centre.x + Math.sin(yaw) * Math.cos(pitch) * reach,
      Math.sin(pitch) * reach,
      centre.z + Math.cos(yaw) * Math.cos(pitch) * reach,
    );
    const glide = seconds === 0 ? 1 : Math.min(1, seconds * 6);
    camera.position.lerp(target, glide);
    look.lerp(centre, glide);
    camera.lookAt(look);
    renderer.render(scene, camera);
  };

  let last = 0;
  const tick = (time: number) => {
    const seconds = last ? Math.min((time - last) / 1000, 0.05) : 0.016;
    last = time;
    draw(seconds);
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
  // Only animate while the scene is on screen.
  const views = new IntersectionObserver(([entry]) => {
    last = 0;
    renderer.setAnimationLoop(entry?.isIntersecting ? tick : null);
  });
  views.observe(host);

  return {
    setRunning(value) {
      running = value;
    },
    setFollow(value) {
      follow = value;
    },
    rotate(dYaw, dPitch) {
      yaw += dYaw;
      pitch = THREE.MathUtils.clamp(pitch + dPitch, 0.18, 1.2);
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
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
