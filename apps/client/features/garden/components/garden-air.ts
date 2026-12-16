import * as THREE from "three";
import { singleLeaf } from "./garden-botany";
import type { Season } from "./garden-season";

type Keep = <T extends { dispose: () => void }>(value: T) => T;
export const gustDuration = 6200;

export function leafFlight(
  origin: THREE.Vector3,
  progress: number,
  seed: number,
  target: THREE.Vector3,
) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const arc = t * Math.PI * 3;
  // Accelerate into the drift, flutter sideways, then settle above the ground.
  const distance = Math.min(135, origin.y * 0.68);
  return target.set(
    origin.x + distance * (t + 0.12 * Math.sin(arc)),
    THREE.MathUtils.lerp(origin.y, 2, t * (0.86 + 0.14 * t)),
    origin.z +
      distance *
        (0.17 * Math.sin(arc + seed) - 0.17 * Math.sin(seed) + 0.13 * t),
  );
}

export function gardenAir(
  scene: THREE.Scene,
  keep: Keep,
  origins: THREE.Vector3[],
  curve: THREE.CatmullRomCurve3,
  random: () => number,
  compact: boolean,
) {
  const count = Math.min(origins.length, compact ? 8 : 18);
  const leaves = new THREE.InstancedMesh(
    keep(singleLeaf()),
    keep(
      new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        vertexColors: true,
        roughness: 0.88,
      }),
    ),
    count,
  );
  leaves.frustumCulled = false;
  const samples = Array.from({ length: count }, (_, i) => {
    return {
      index: Math.floor((i * origins.length) / count),
      delay: random() * 0.34,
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
  const geometry = keep(new THREE.BufferGeometry());
  const positions = new THREE.BufferAttribute(
    new Float32Array(sparks.length * 3),
    3,
  );
  const pulses = new THREE.BufferAttribute(new Float32Array(sparks.length), 1);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("pulse", pulses);
  const material = keep(
    new THREE.ShaderMaterial({
      uniforms: {
        screenHeight: { value: 1 },
        night: { value: false },
        frost: { value: false },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
 attribute float pulse;
 varying float brightness;
 uniform float screenHeight;uniform bool night;
 void main(){
 vec4 eye=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*eye;
 float depth=max(1.,-eye.z);
 brightness=pulse*(1.-smoothstep(1600.,3300.,depth))*smoothstep(45.,170.,depth);
 gl_PointSize=clamp((night?32.:7.)*screenHeight*projectionMatrix[1][1]/depth,night?4.:2.,night?44.:11.);
 }`,
      fragmentShader: `
 uniform bool night;
 uniform bool frost;
 varying float brightness;
 void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float halo=pow(max(0.,1.-r),3.);
 float core=1.-smoothstep(.04,.19,r);
 if(frost){gl_FragColor=vec4(.79,.91,1.,brightness*(1.-smoothstep(.12,.77,r)));return;}
 if(!night){gl_FragColor=vec4(1.,.92,.54,brightness*pow(max(0.,1.-r),1.8));return;}
 gl_FragColor=vec4(mix(vec3(.65,1.,.18),vec3(1.,1.,.76),core),brightness*(core+.46*halo));
 }`,
    }),
  );
  const flies = new THREE.Points(geometry, material);
  flies.frustumCulled = false;
  scene.add(leaves, flies);
  let previous: Season | undefined;
  const tint = new THREE.Color();
  return (
    phase: number,
    dark: boolean,
    height: number,
    cycle: number,
    season: Season = "autumn",
  ) => {
    if (previous !== season) {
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
    leaves.visible = !winter && phase > 0 && phase < 1 && count > 0;
    if (leaves.visible) {
      samples.forEach(({ index, delay, seed: angle, size }, i) => {
        const origin = origins[(index + cycle) % origins.length]!;
        const seed = angle + cycle * 2.4;
        const t = THREE.MathUtils.clamp((phase - delay) / 0.66, 0, 1);
        leafFlight(origin, t, seed, dummy.position);
        dummy.rotation.set(
          0.45 * Math.cos(t * 16 + seed),
          seed + t * 6,
          seed + t * 9,
        );
        dummy.scale.setScalar(
          size *
            (season === "spring" ? 0.51 : 1) *
            THREE.MathUtils.smoothstep(t, 0, 0.09) *
            (1 - THREE.MathUtils.smoothstep(t, 0.86, 1)),
        );
        dummy.updateMatrix();
        leaves.setMatrixAt(i, dummy.matrix);
      });
      leaves.instanceMatrix.needsUpdate = true;
    }
    material.uniforms.frost!.value = winter;
    material.uniforms.night!.value = dark && !winter;
    material.uniforms.screenHeight!.value = height;
    sparks.forEach(({ x, y, z, seed, speed }, i) => {
      const t = phase * Math.PI * 2;
      positions.setXYZ(
        i,
        x + 24 * Math.cos(t + seed) + (dark ? 0 : 46 * envelope * envelope),
        winter
          ? 430 * (1 - (((seed + cycle + phase) * speed) % 1))
          : y * (dark ? 1 : 2.3) + 11 * Math.sin(2 * t + seed),
        z + 17 * Math.sin(t + seed),
      );
      pulses.setX(
        i,
        winter
          ? 0.76
          : dark
            ? 0.13 +
              0.22 * Math.pow(Math.cos(seed), 6) +
              envelope *
                (0.1 +
                  0.73 *
                    Math.pow(Math.max(0, Math.sin(3 * t * speed + seed)), 3))
            : 0.35 + 0.32 * Math.sin(seed + t),
      );
    });
    positions.needsUpdate = true;
    pulses.needsUpdate = true;
  };
}
