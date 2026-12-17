import * as THREE from "three";

export const weatherLabels = {
  auto: "Tự động",
  clear: "Nắng",
  cloudy: "Nhiều mây",
  rain: "Mưa",
  mist: "Sương",
};
export type WeatherMode = keyof typeof weatherLabels;

const presets = {
  clear: { cloud: 0, rain: 0, mist: 0, wind: 1 },
  cloudy: { cloud: 0.7, rain: 0, mist: 0.12, wind: 1.26 },
  rain: { cloud: 1, rain: 1, mist: 0.45, wind: 1.6 },
  mist: { cloud: 0.34, rain: 0, mist: 1, wind: 0.65 },
};
const cycle = [presets.clear, presets.cloudy, presets.rain, presets.mist];
export const weatherInterval = 45000;

// Use elapsed garden time so pausing the scene also pauses evaporation.
export function surfaceMoisture(
  previous: number | undefined,
  rain: number,
  deltaMs: number,
  reduced: boolean,
) {
  if (previous === undefined || reduced) return rain;
  const duration = rain > previous ? 850 : 12000;
  const next = rain + (previous - rain) * Math.exp(-deltaMs / duration);
  return Math.abs(next - rain) < 0.001 ? rain : next;
}

export function windStrength(speed: number) {
  return THREE.MathUtils.clamp(1 + 0.6 * (speed - 1), 0.75, 1.4);
}

// Hold each look for 30 seconds, then ease into the next over 15 seconds.
export function weatherAt(mode: WeatherMode, time: number) {
  if (mode !== "auto") return presets[mode];
  const index = Math.floor(time / weatherInterval) % cycle.length;
  const from = cycle[index]!;
  const t = THREE.MathUtils.smoothstep(
    time % weatherInterval,
    30000,
    weatherInterval,
  );
  if (!t) return from;
  const to = cycle[(index + 1) % cycle.length]!;
  const blend = (key: keyof typeof from) =>
    THREE.MathUtils.lerp(from[key], to[key], t);
  return {
    cloud: blend("cloud"),
    rain: blend("rain"),
    mist: blend("mist"),
    wind: blend("wind"),
  };
}

type Keep = <T extends { dispose: () => void }>(item: T) => T;

// One depth-tested line batch. Both endpoints wrap together above the canopy.
export function gardenRain(
  scene: THREE.Scene,
  keep: Keep,
  compact: boolean,
  random: () => number,
) {
  const count = compact ? 1250 : 3000;
  const data = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const x = (random() - 0.5) * 3000,
      z = (random() - 0.5) * 3000,
      phase = random();
    data.set([x, phase, z, x, phase, z], i * 6);
  }
  const geometry = keep(new THREE.BufferGeometry());
  geometry.setAttribute("position", new THREE.BufferAttribute(data, 3));
  const clock = { value: 0 },
    alpha = { value: 0 };
  const material = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock, alpha },
      vertexShader: `
      uniform float clock;
      varying float opacity;
      void main(){
        float top=float(gl_VertexID % 2);
        float speed=.92+.28*fract(position.y*31.);
        float y=fract(position.y-clock*speed)*920.+top*speed*23.;
        vec3 drop=vec3(position.x-.16*y,y,position.z-.04*y);
        vec4 eye=modelViewMatrix*vec4(drop,1.);
        opacity=(1.-.82*top)*smoothstep(28.,180.,-eye.z)*(1.-smoothstep(1400.,2700.,-eye.z));
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      uniform float alpha;
      varying float opacity;
      void main(){
        gl_FragColor=vec4(.62,.79,1.,alpha*opacity);
        #include <colorspace_fragment>
      }`,
    }),
  );
  const rain = new THREE.LineSegments(geometry, material);
  rain.frustumCulled = false;
  rain.layers.set(1);
  rain.visible = false;
  scene.add(rain);
  return (time: number, strength: number, dark: boolean) => {
    rain.visible = strength > 0.001;
    clock.value = time / 1000;
    alpha.value = strength * (dark ? 0.29 : 0.44);
  };
}
