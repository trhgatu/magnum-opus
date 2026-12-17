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

// Reuse each falling segment for its short rebound at the terrain surface.
export function gardenRain(
  scene: THREE.Scene,
  keep: Keep,
  compact: boolean,
  random: () => number,
  tips: readonly THREE.Vector3[] = [],
  elevation: (x: number, z: number) => number = () => 0,
) {
  const count = compact ? 1250 : 3000;
  const drips = Math.min(tips.length, compact ? 32 : 96);
  const total = count + drips;
  const data = new Float32Array(total * 6);
  const landing = new Float32Array(total * 4);
  for (let i = 0; i < total; i++) {
    const tip =
      i < count
        ? undefined
        : tips[Math.floor(((i - count) * tips.length) / drips)];
    const x = tip?.x ?? (random() - 0.5) * 3000,
      z = tip?.z ?? (random() - 0.5) * 3000,
      phase = random();
    const ground = elevation(x, z);
    const height = tip ? Math.max(1, tip.y - ground) : 0;
    landing.set([ground, height, ground, height], i * 4);
    data.set([x, phase, z, x, phase, z], i * 6);
  }
  const geometry = keep(new THREE.BufferGeometry());
  geometry.setAttribute("position", new THREE.BufferAttribute(data, 3));
  geometry.setAttribute("landing", new THREE.BufferAttribute(landing, 2));
  const clock = { value: 0 },
    dripAlpha = { value: 0 },
    alpha = { value: 0 };
  const material = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock, alpha, dripAlpha },
      vertexShader: `
      attribute vec2 landing;
      uniform float clock, alpha, dripAlpha;
      varying float opacity;
      void main(){
        float top=float(gl_VertexID % 2);
        bool drip=landing.y>0.;
        float speed=.92+.28*fract(position.y*31.);
        float fall=drip?sqrt(landing.y/420.):1./speed;
        float age=fract(position.y+clock/(fall+(drip?1.35:.14)))*(fall+(drip?1.35:.14));
        float intensity=drip?dripAlpha:alpha;
        vec3 drop=vec3(position.x,landing.x,position.z);
        if(age<fall){
          float t=age/fall;
          float y=drip?landing.y*(1.-t*t)+top*min(landing.y*t*t,2.+5.*t)
                      :920.*(1.-t)+top*speed*23.;
          drop.y+=y;
          if(!drip)drop.xz-=vec2(.16,.04)*y;
        }else{
          float t=clamp((age-fall)/.14,0.,1.);
          float a=position.y*91.;
          drop.xz+=vec2(cos(a),sin(a))*(t*5.+top*1.7);
          drop.y+=.25+11.*t*(1.-t)+top*(1.-t);
          intensity*=1.-t;
        }
        vec4 eye=modelViewMatrix*vec4(drop,1.);
        opacity=intensity*(1.-.72*top)*smoothstep(5.,drip?35.:120.,-eye.z)*(1.-smoothstep(1400.,2700.,-eye.z));
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      varying float opacity;
      void main(){
        gl_FragColor=vec4(.62,.79,1.,opacity);
        #include <colorspace_fragment>
      }`,
    }),
  );
  const rain = new THREE.LineSegments(geometry, material);
  rain.frustumCulled = false;
  rain.layers.set(1);
  rain.visible = false;
  scene.add(rain);
  return (
    time: number,
    strength: number,
    dark: boolean,
    wet = strength,
    reduced = false,
  ) => {
    const falling = strength > 0.001;
    dripAlpha.value = reduced
      ? 0
      : THREE.MathUtils.smoothstep(wet, 0.18, 0.9) * (dark ? 0.48 : 0.76);
    const dripping = drips > 0 && dripAlpha.value > 0;
    rain.visible = falling || dripping;
    geometry.setDrawRange(
      falling ? 0 : count * 2,
      2 * ((falling ? count : 0) + (dripping ? drips : 0)),
    );
    clock.value = time / 1000;
    alpha.value = strength * (dark ? 0.29 : 0.44);
  };
}
