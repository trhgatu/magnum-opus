import * as THREE from "three";
import { singleLeaf } from "./garden-botany";
import { wildlifeClock } from "./garden-ecosystem";
import { blossomSpray, type Season } from "./garden-season";

type Keep = <T extends { dispose: () => void }>(value: T) => T;
export const gustDuration = 6200;

type Ground = (x: number, z: number) => number;
const flat: Ground = () => 0;

export function leafFlight(
  origin: THREE.Vector3,
  progress: number,
  seed: number,
  target: THREE.Vector3,
  petal = false,
  windTravel = THREE.MathUtils.clamp(progress, 0, 1),
  ground: Ground = flat,
) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const sway = 4 * t * (1 - t);
  const flutter = seed + t * Math.PI * (petal ? 5 : 3);
  // Drift along the same X/Z bearing as the canopy, with a lateral flutter.
  const span = Math.min(135, origin.y * (petal ? 0.86 : 0.61));
  const forward = span * windTravel;
  const cross = span * sway * (petal ? 0.22 : 0.14) * Math.sin(flutter);
  const x = origin.x + forward - 0.32 * cross;
  const z = origin.z + 0.32 * forward + cross;
  // Linear drag limits vertical speed after the initial acceleration.
  const drag = petal ? 7 : 4;
  const fall = (drag * t + Math.expm1(-drag * t)) / (drag + Math.expm1(-drag));
  const floor = ground(x, z) + 2;
  return target.set(x, THREE.MathUtils.lerp(origin.y, floor, fall), z);
}

// A soft glow followed by a shorter echo. Use elapsed time, independent of gusts.
export function fireflyPulse(seconds: number, seed: number, speed: number) {
  const angle = seconds * (1.2 + speed) + seed;
  const glow = Math.max(0, Math.cos(angle)) ** 4;
  const echo = Math.max(0, Math.cos(angle - 1.62)) ** 10;
  return 0.12 + 0.84 * glow + 0.44 * echo;
}

export function fireflyReply(
  seconds: number,
  seed: number,
  speed: number,
  leader: { seed: number; speed: number },
  slot: number,
) {
  const own = fireflyPulse(seconds, seed, speed);
  const reply = fireflyPulse(seconds - slot * 0.32, leader.seed, leader.speed);
  return 0.36 * own + 0.64 * reply;
}

export function gardenAir(
  scene: THREE.Scene,
  keep: Keep,
  origins: THREE.Vector3[],
  curve: THREE.CatmullRomCurve3,
  random: () => number,
  compact: boolean,
  ground: Ground = flat,
) {
  const count = Math.min(origins.length, compact ? 8 : 18);
  const leaf = keep(singleLeaf());
  const petal = keep(blossomSpray(1));
  const leaves = new THREE.InstancedMesh(
    leaf,
    keep(
      new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        vertexColors: true,
        roughness: 0.88,
      }),
    ),
    count,
  );
  leaves.name = "garden-falling-foliage";
  leaves.frustumCulled = false;
  const samples = Array.from({ length: count }, (_, i) => {
    return {
      index: Math.floor((i * origins.length) / count),
      delay: random() * 0.34,
      release: -1,
      travel: 0,
      seed: random() * Math.PI * 2,
      size: 9 + random() * 6,
    };
  });
  const dummy = new THREE.Object3D();
  const sparks = Array.from({ length: compact ? 18 : 42 }, () => {
    const at = curve.getPointAt(random());
    return {
      x: at.x + random() * 310 - 155,
      z: at.z + random() * 330 - 165,
      y: 18 + random() * 92,
      seed: random() * Math.PI * 2,
      speed: 0.6 + random() * 0.6,
    };
  });
  // Group visitors near the path without changing the distribution of snow or pollen.
  const visitors = sparks.map(({ seed, y }, i) => {
    const anchor = sparks[i - (i % 3)]!;
    const scale = Math.min(
      1,
      680 / Math.max(1, Math.hypot(anchor.x, anchor.z)),
    );
    return {
      x: anchor.x * scale + Math.cos(seed) * 42,
      y: 24 + y * 0.5,
      z: anchor.z * scale + Math.sin(seed) * 42,
    };
  });
  const geometry = keep(new THREE.BufferGeometry());
  const positions = new THREE.BufferAttribute(
    new Float32Array(sparks.length * 3),
    3,
  );
  const pulses = new THREE.BufferAttribute(new Float32Array(sparks.length), 1);
  const insects = new THREE.BufferAttribute(new Uint8Array(sparks.length), 1);
  geometry.setAttribute("insect", insects);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("pulse", pulses);
  const material = keep(
    new THREE.ShaderMaterial({
      uniforms: {
        screenHeight: { value: 1 },
        frost: { value: false },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
 attribute float pulse;
 attribute float insect;
 varying float visitor;
 varying float brightness;
 uniform float screenHeight;
 void main(){
 visitor=insect;
 bool night=insect>.5;
 vec4 eye=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*eye;
 float depth=max(1.,-eye.z);
 brightness=pulse*(1.-smoothstep(1600.,3300.,depth))*smoothstep(45.,170.,depth);
 gl_PointSize=clamp((night?29.+16.*pulse:7.)*screenHeight*projectionMatrix[1][1]/depth,night?8.:2.,night?44.:11.);
 }`,
      fragmentShader: `
 varying float visitor;
 uniform bool frost;
 varying float brightness;
 void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float halo=pow(max(0.,1.-r),3.);
 float core=1.-smoothstep(.07,.25,r);
 if(visitor<.5 && frost){gl_FragColor=vec4(.79,.91,1.,brightness*(1.-smoothstep(.12,.77,r)));return;}
 if(visitor<.5){gl_FragColor=vec4(1.,.92,.54,brightness*pow(max(0.,1.-r),1.8));return;}
 gl_FragColor=vec4(mix(vec3(.65,1.,.18),vec3(1.,1.,.76),core),brightness*(core+.72*halo));
 }`,
    }),
  );
  const flies = new THREE.Points(geometry, material);
  flies.frustumCulled = false;
  scene.add(leaves, flies);
  let lastTime = 0,
    lastWind = 0;
  let previousDark: boolean | undefined;
  const fireflyTime = wildlifeClock();
  let previous: Season | undefined;
  const tint = new THREE.Color();
  return (
    phase: number,
    dark: boolean,
    height: number,
    cycle: number,
    season: Season = "autumn",
    elapsed = (cycle + phase) * gustDuration,
    glow = 1,
    fireflyRate = 1,
  ) => {
    if (previous !== season || previousDark !== dark) {
      // Share a single draw call with the remaining snow on winter nights.
      for (let i = 0; i < sparks.length; i++)
        insects.setX(i, dark && (season !== "winter" || i % 4 === 0) ? 1 : 0);
      insects.needsUpdate = true;
      previousDark = dark;
    }
    if (previous !== season) {
      leaves.geometry = season === "spring" ? petal : leaf;
      for (const sample of samples) sample.release = -1;
      const colors =
        season === "spring"
          ? [0xffcadb, 0xfff3ef]
          : season === "summer"
            ? [0x86b63f, 0xb8da54]
            : [0xffbd42, 0xf0691b];
      for (let i = 0; i < count; i++)
        leaves.setColorAt(i, tint.set(colors[i % 3 === 0 ? 0 : 1]!));
      if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
      leaves.count = season === "summer" ? Math.ceil(count / 4) : count;
      previous = season;
    }
    const winter = season === "winter";
    const envelope = Math.sin(Math.PI * phase);
    const spring = season === "spring";
    const wind = (cycle + phase) * gustDuration;
    const dt = elapsed - lastTime;
    const speed = dt > 0 ? (wind - lastWind) / dt : 0;
    lastWind = wind;
    lastTime = elapsed;
    leaves.visible = !winter && elapsed > 0 && count > 0;
    if (leaves.visible) {
      let airborne = false;
      for (let i = 0; i < leaves.count; i++) {
        const sample = samples[i]!;
        const period = gustDuration * (0.93 + sample.delay);
        const release = Math.floor(elapsed / period - sample.delay);
        if (release < 0) {
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          leaves.setMatrixAt(i, dummy.matrix);
          continue;
        }
        const age = elapsed - (release + sample.delay) * period;
        const origin = origins[(sample.index + release) % origins.length]!;
        const duration = Math.min(
          period * 0.85,
          (spring ? 3100 : 2300) + origin.y * 10,
        );
        const t = Math.min(age / duration, 1);
        const seed = sample.seed + release * 2.4;
        // Integrate only while airborne. A wind change cannot move a landed leaf.
        if (sample.release !== release || dt < 0) {
          sample.release = release;
          sample.travel = t * (dt > 0 ? speed : 1);
        } else if (dt > 0) {
          sample.travel +=
            (speed *
              Math.max(0, Math.min(age, duration) - Math.max(0, age - dt))) /
            duration;
        }
        leafFlight(
          origin,
          t,
          seed,
          dummy.position,
          spring,
          sample.travel,
          ground,
        );
        const free = 1 - THREE.MathUtils.smoothstep(t, 0.74, 1);
        dummy.rotation.set(
          free * 0.72 * Math.cos(t * 16 + seed),
          seed + t * (spring ? 5 : 3),
          free * (spring ? 0.65 : 1.1) * Math.sin(t * 13 + seed),
          "YXZ",
        );
        const scale =
          THREE.MathUtils.smoothstep(t, 0, 0.075) *
          (1 - THREE.MathUtils.smoothstep(age - duration, 180, 780));
        if (scale > 0) airborne = true;
        dummy.scale.setScalar(sample.size * (spring ? 0.55 : 1) * scale);
        dummy.updateMatrix();
        leaves.setMatrixAt(i, dummy.matrix);
      }
      leaves.visible = airborne;
      if (airborne) leaves.instanceMatrix.needsUpdate = true;
    }
    material.uniforms.frost!.value = winter;
    material.uniforms.screenHeight!.value = height;
    const seconds = fireflyTime(elapsed, fireflyRate) / 1000;
    sparks.forEach(({ x, y, z, seed, speed }, i) => {
      if (insects.getX(i)) {
        const home = visitors[i]!;
        const a = seconds * speed + seed;
        positions.setXYZ(
          i,
          home.x + 26 * Math.sin(a * 0.7) + 8 * Math.cos(a * 1.6),
          home.y + 12 * Math.sin(a * 1.15) + 5 * Math.cos(seconds + seed),
          home.z + 23 * Math.cos(a * 0.93) + 6 * Math.sin(2 * a),
        );
        const slot = i % 3;
        pulses.setX(
          i,
          glow *
            (winter || !slot
              ? fireflyPulse(seconds, seed, speed)
              : fireflyReply(seconds, seed, speed, sparks[i - slot]!, slot)),
        );
        return;
      }
      const t = phase * Math.PI * 2;
      positions.setXYZ(
        i,
        x + 24 * Math.cos(t + seed) + (dark ? 0 : 46 * envelope * envelope),
        winter
          ? 430 * (1 - (((seed + cycle + phase) * speed) % 1))
          : y * 2.3 + 11 * Math.sin(2 * t + seed),
        z + 17 * Math.sin(t + seed),
      );
      pulses.setX(i, winter ? 0.76 : 0.35 + 0.32 * Math.sin(seed + t));
    });
    positions.needsUpdate = true;
    pulses.needsUpdate = true;
  };
}
