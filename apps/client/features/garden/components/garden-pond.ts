import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import type { Footprint } from "./garden-meadow";

export function pondSite(blockers: Footprint[]) {
  for (const radius of [202, 165, 130]) {
    for (const [x, z] of [
      [415, 232],
      [455, 325],
      [504, 282],
      [-375, -183],
      [-180, -425],
      [125, -525],
      [-520, -160],
    ] as const) {
      const site = { x, z, radius };
      if (!blockers.some((b) => touchesPond(site, b))) return site;
    }
  }
  return null;
}

// Use an enlarged ellipse to leave room for bank stones and hanging foliage.
export function touchesPond(site: Footprint, b: Footprint) {
  return (
    Math.hypot(site.x - b.x, (site.z - b.z) / 0.69) <
    site.radius + (b.radius + 24) / 0.69
  );
}

export function bank(a: number) {
  return (
    0.865 +
    0.065 * Math.sin(3 * a) +
    0.046 * Math.cos(5 * a) +
    0.021 * Math.sin(9 * a)
  );
}

// Coordinates are relative to the pond radius, before the shoreline distortion.
export function swim(phase: number, index: number, pose: THREE.Vector4) {
  const a = phase * Math.PI * 2 + index * 2.1;
  const r = 0.24 + index * 0.083;
  const x = r * Math.cos(a),
    y = 0.57 * r * Math.sin(a);
  const heading = Math.atan2(0.57 * Math.cos(a), -Math.sin(a));
  return pose.set(x, y, Math.cos(heading), Math.sin(heading));
}

const waterShader = {
  uniforms: {
    tDiffuse: { value: null },
    color: { value: null },
    textureMatrix: { value: null },
    night: { value: false },
    phase: { value: 0 },
    fish: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) },
    pondRadius: { value: 1 },
  },
  vertexShader: `
 uniform mat4 textureMatrix;
 uniform float pondRadius;
 varying vec2 pondPoint;
 varying vec4 mirror;
 varying vec2 local;
 varying vec3 eye;
 void main(){
 mirror=textureMatrix*vec4(position,1.);
 pondPoint=position.xy/pondRadius;
 local=uv*2.-1.;
 eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
  fragmentShader: `
 uniform sampler2D tDiffuse;
 uniform bool night;
 uniform float phase;
 varying vec2 pondPoint;
 uniform vec4 fish[3];
 varying vec4 mirror;
 varying vec2 local;
 varying vec3 eye;
 void main(){
 vec2 p=local*vec2(1.,.69);
 float t=phase*6.2831853;
 float swell=sin(p.x*19.+p.y*42.+t*2.)+.55*sin(p.x*41.-p.y*71.-t*3.);
 float rings=length(p-vec2(-.24,.07));
 float wave=sin(108.*rings-t*5.)*exp(-rings*6.)*sin(t*.5);
 vec2 tilt=vec2(sin(p.y*70.+p.x*11.+t)+wave,swell+wave*2.);
 vec2 wake=vec2(0.);
 float edge=smoothstep(.56,1.,length(local));
 vec3 water=mix(vec3(.008,.076,.081),vec3(.114,.245,.147),edge);
 // Koi lie below the surface highlights. Refract them with the same wave normals.
 for(int i=0;i<3;i++){
 vec4 pose=fish[i];
 vec2 d=pondPoint+tilt*.003-pose.xy;
 vec2 q=vec2(dot(d,pose.zw),dot(d,vec2(-pose.w,pose.z)))*11.;
 if(q.x<0. && q.x>-3. && abs(q.y)<1.6){
 float ridge=abs(q.y)+.42*q.x;
 float amp=smoothstep(-3.,-.9,q.x)*smoothstep(0.,.8,-q.x)*(1.-smoothstep(.0,.45,abs(ridge)));
 wake+=amp*sin(14.*ridge+4.*t)*mat2(pose.zw,-pose.w,pose.z)*vec2(.42,sign(q.y));
 }
 if(dot(q,q)<3.){
 float bend=sin(9.*t+float(i)+q.x*2.)*.18;
 q.y+=bend*smoothstep(.0,1.1,-q.x);
 float body=length(q*vec2(1.18,3.6));
 float tail=max(abs(q.x+1.)*3.2,abs(q.y)*4.8+1.75*(q.x+1.));
 float shape=min(body,tail);
 vec3 pigment=mix(vec3(.85,.19,.024),vec3(.93,.82,.61),smoothstep(.1,.25,sin(q.x*8.+float(i))+q.y*4.));
 water=mix(water,pigment*(1.-.32*abs(q.y)),.74*(1.-smoothstep(.78,1.08,shape)));
 }
 }
 tilt+=wake;
 vec2 sampleUV=mirror.xy/mirror.w+tilt*vec2(.002,.005);
 vec3 reflected=texture2D(tDiffuse,clamp(sampleUV,.001,.999)).rgb;
 if(night)water*=vec3(.13,.21,.34);
 vec3 viewDir=normalize(eye);
 float fresnel=pow(1.-clamp(viewDir.y,0.,1.),3.);
 vec3 result=mix(water,reflected,(.18+.49*fresnel)*(1.-.69*edge));
 vec3 n=normalize(vec3(tilt.x*.057,1.,tilt.y*.096));
 float glint=pow(max(0.,dot(reflect(normalize(vec3(.85,-.85,1.27)),n),viewDir)),95.);
 // Thin broken highlights follow wave crests even when the reflected sky is clear.
 float crest=sin(p.y*126.+1.5*swell-t*3.)+.44*sin(p.x*58.+p.y*72.+t*2.);
 float fleck=smoothstep(1.2,1.44,crest)*smoothstep(-.3,.8,swell);
 result+=vec3(.67,.92,1.)*(.19*fleck+.013*swell)*(1.-edge)*(night?.24:1.);
 result+=vec3(1.,.83,.52)*glint*(night?.14:1.55);
 result+=vec3(.65,.85,.88)*smoothstep(.92,1.,length(local))*.14*(night?.15:1.);
 gl_FragColor=vec4(result,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
};

type Keep = <T extends { dispose: () => void }>(resource: T) => T;
export function pondWater(
  scene: THREE.Scene,
  site: Footprint,
  compact: boolean,
  keep: Keep,
) {
  const geometry = keep(new THREE.CircleGeometry(1, 96));
  const pos = geometry.getAttribute("position");
  for (let i = 1; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i);
    const r = bank(Math.atan2(-y, x)) * site.radius;
    pos.setXY(i, x * r, y * r * 0.69);
  }
  const size = compact ? 256 : 512;
  const pond = keep(
    new Reflector(geometry, {
      textureWidth: size,
      textureHeight: size,
      multisample: 0,
      shader: waterShader,
    }),
  );
  pond.getRenderTarget().texture.type = THREE.UnsignedByteType;
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(site.x, 0.35, site.z);
  scene.add(pond);
  const uniforms = (pond.material as THREE.ShaderMaterial).uniforms;
  uniforms.pondRadius!.value = site.radius;
  const fish = uniforms.fish!.value as THREE.Vector4[];
  const capture = pond.onBeforeRender.bind(pond);
  const last = new THREE.Matrix4();
  const projection = new THREE.Matrix4();
  let lastMist = -1;
  let dirty = true;
  pond.onBeforeRender = (renderer, world, camera, ...args) => {
    // Refresh at a few points during a weather change, never on every raindrop.
    const mist =
      world.fog instanceof THREE.Fog ? Math.round(world.fog.near / 100) : 0;
    if (
      !dirty &&
      mist === lastMist &&
      last.equals(camera.matrixWorld) &&
      projection.equals(camera.projectionMatrix)
    )
      return;
    pond.getReflectionCamera(camera).layers.disable(1);
    capture(renderer, world, camera, ...args);
    lastMist = mist;
    last.copy(camera.matrixWorld);
    projection.copy(camera.projectionMatrix);
    dirty = false;
  };
  return (phase: number, dark: boolean) => {
    dirty ||= uniforms.night!.value !== dark;
    uniforms.night!.value = dark;
    uniforms.phase!.value = phase;
    fish.forEach((pose, i) => swim(phase, i, pose));
  };
}
