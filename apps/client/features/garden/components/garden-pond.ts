import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import type { Footprint } from "./garden-meadow";
import type { Season } from "./garden-season";
import { wildlifeClock } from "./garden-ecosystem";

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
  const t = phase * Math.PI * 2;
  // Periodic speed changes keep the loop seamless and the school separated.
  const a = t + index * 2.1 + 0.32 * Math.sin(t + 2.6 * index);
  const bend = 2 * a + index * 1.4;
  const r = 0.24 + index * 0.083 + 0.041 * Math.sin(bend);
  const dr = 0.082 * Math.cos(bend);
  const x = r * Math.cos(a),
    y = 0.59 * r * Math.sin(a);
  const heading = Math.atan2(
    0.59 * (dr * Math.sin(a) + x),
    dr * Math.cos(a) - r * Math.sin(a),
  );
  return pose.set(x, y, Math.cos(heading), Math.sin(heading));
}

// Bake contact shadows in pond coordinates once, including the small offset
// away from the sun. Texture Y follows pondPoint.y, i.e. negative world Z.
export function padShade(site: Footprint, pads: Footprint[]) {
  const size = 128;
  const texels = new Uint8Array(size * size).fill(255);
  const scale = size / (2 * site.radius);
  for (const pad of pads) {
    const r = pad.radius * scale;
    const u = size / 2 + (pad.x - site.x) * scale + 0.18 * r;
    const v = size / 2 - (pad.z - site.z) * scale - 0.26 * r;
    for (
      let y = Math.max(0, Math.floor(v - 1.6 * r));
      y < Math.min(size, v + 1.6 * r);
      y++
    )
      for (
        let x = Math.max(0, Math.floor(u - 1.6 * r));
        x < Math.min(size, u + 1.6 * r);
        x++
      ) {
        const distance = Math.hypot(x + 0.5 - u, y + 0.5 - v) / r;
        const shade =
          0.35 + 0.65 * THREE.MathUtils.smoothstep(distance, 0.7, 1.55);
        const k = y * size + x;
        texels[k] = Math.min(texels[k]!, Math.round(shade * 255));
      }
  }
  const map = new THREE.DataTexture(texels, size, size, THREE.RedFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function lilyPad() {
  const shape = new THREE.RingGeometry(0.015, 1, 32, 3, 0.15, 5.98);
  shape.rotateX(-Math.PI / 2);
  const p = shape.getAttribute("position");
  const colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    const a = Math.atan2(z, x),
      r = Math.hypot(x, z);
    const ripple = Math.sin(a * 7) + 0.38 * Math.sin(a * 11);
    const scale = 1 + 0.045 * ripple + 0.065 * Math.cos(a * 3);
    p.setXYZ(i, x * scale, r * r * (0.48 + 0.37 * ripple), z * scale);
    const tint = new THREE.Color(0x345334).lerp(
      new THREE.Color(0x94af48),
      r * 0.76,
    );
    colors.push(...tint.multiplyScalar((i % 33) % 2 ? 0.88 : 1.13).toArray());
  }
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shape.computeVertexNormals();
  return shape;
}

// Petals grow along local +Z. Their edges curl up around a recessed midrib.
export function lilyPetal() {
  const shape = new THREE.PlaneGeometry(1, 1, 4, 6);
  const p = shape.getAttribute("position"),
    colors = [];
  for (let i = 0; i < p.count; i++) {
    const t = 0.5 - p.getY(i),
      edge = p.getX(i) * 2;
    const width = 0.018 + Math.sin(t * Math.PI) ** 0.72;
    p.setXYZ(i, edge * width, 0.43 * t * t + 0.24 * edge * edge * width, t);
    const tint = new THREE.Color(0xb62d62).lerp(
      new THREE.Color(0xffe9ed),
      Math.sqrt(t),
    );
    colors.push(...tint.multiplyScalar(1 - 0.12 * Math.abs(edge)).toArray());
  }
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shape.computeVertexNormals();
  return shape;
}

const waterShader = {
  uniforms: {
    tDiffuse: { value: null },
    shadeMap: { value: null },
    color: { value: null },
    textureMatrix: { value: null },
    night: { value: false },
    phase: { value: 0 },
    fishPhase: { value: 0 },
    rain: { value: 0 },
    swimRate: { value: 1 },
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
 uniform sampler2D shadeMap;
 uniform bool night;
 uniform float phase;
 uniform float fishPhase;
 uniform float rain, swimRate;
 varying vec2 pondPoint;
 uniform vec4 fish[3];
 varying vec4 mirror;
 varying vec2 local;
 varying vec3 eye;
 void main(){
 vec2 p=local*vec2(1.,.69);
 float t=phase*6.2831853;
 float swell=sin(p.x*19.+p.y*42.+t*2.)+.55*sin(p.x*41.-p.y*71.-t*3.);
 vec2 tilt=vec2(sin(p.y*70.+p.x*11.+t),swell);
 float rim=0.;
 if(rain>0.){
 // One staggered impact per cell. Fade the ring before it reaches a seam.
 vec2 grid=pondPoint*4.5;
 vec2 cell=floor(grid);
 float seed=fract(sin(dot(cell,vec2(37.1,91.7)))*4375.31);
 float pulse=phase*5.+seed;
 float age=fract(pulse);
 // Shift the next impact only while the previous ring is invisible.
 float drop=seed+.37*mod(floor(pulse),5.);
 vec2 offset=fract(grid)-.5-.28*(fract(drop*vec2(13.,29.))-.5);
 float radius=length(offset);
 float front=radius-.34*age;
 float pixel=max(length(fwidth(grid)),.001);
 float strength=rain*(1.-smoothstep(.08,.42,pixel))*smoothstep(0.,.09,age)*(1.-smoothstep(.32,1.,age))*(1.-smoothstep(.29,.36,radius));
 float band=1.-smoothstep(.004,.037+.32*pixel,abs(front));
 vec2 radial=offset/max(radius,.01);
 float ripple=band*strength;
 rim=ripple*(.48+.45*dot(radial,vec2(-.6,.8)));
 tilt+=radial*ripple*clamp(front*48.,-1.,1.)*2.4;
 }
 vec2 wake=vec2(0.);
 float shore=length(local);
 float edge=smoothstep(.46,1.,shore);
 vec2 bed=pondPoint+tilt*.004;
 float sand=.5+.25*sin(33.*bed.x+sin(54.*bed.y))+.25*cos(68.*bed.y+sin(32.*bed.x));
 float depth=1.-smoothstep(.25,1.,shore+.07*(sand-.5));
 vec3 shallows=mix(vec3(.045,.145,.092),vec3(.245,.262,.114),sand);
 vec3 water=mix(shallows,vec3(.004,.039,.048),depth);
 float lattice=sin(51.*bed.x+2.*swell+t)+sin(65.*bed.y+tilt.x-t);
 water+=vec3(.054,.078,.048)*(1.-smoothstep(.0,.36,abs(lattice)))*edge;
 // Koi lie below the surface highlights. Refract them with the same wave normals.
 for(int i=0;i<3;i++){
 vec4 pose=fish[i];
 vec2 d=pondPoint+tilt*.003-pose.xy;
 vec2 q=vec2(dot(d,pose.zw),dot(d,vec2(-pose.w,pose.z)))*(11.5+float(i)*.8);
 if(q.x<0. && q.x>-3. && abs(q.y)<1.6){
 float ridge=abs(q.y)+.42*q.x;
 float amp=smoothstep(-3.,-.9,q.x)*smoothstep(0.,.8,-q.x)*(1.-smoothstep(.0,.45,abs(ridge)));
 wake+=amp*swimRate*sin(14.*ridge+25.132741*fishPhase)*mat2(pose.zw,-pose.w,pose.z)*vec2(.42,sign(q.y));
 }
 if(dot(q,q)<3.){
 float beat=sin(56.54866776*fishPhase+float(i)+q.x*2.6);
 q.y+=beat*.24*smoothstep(.0,1.25,-q.x);
 float side=abs(q.y);
 float body=length(vec2(q.x*1.23,q.y*(3.9-1.15*q.x)));
 float tail=max(abs(q.x+1.+side*.7)*3.7,side*4.2+1.55*(q.x+1.));
 float fin=length(vec2((q.x-.18+side*.63)*7.,(side-.24)*6.));
 float shape=min(body,min(fin,tail));
 vec3 cream=vec3(.95,.83,.62);
 vec3 ink=i==1?vec3(.98,.44,.027):vec3(.92,.115,.012);
 float markings=sin(q.x*9.+float(i))+sin(q.y*12.+q.x*3.)*.65;
 vec3 pigment=mix(ink,cream,smoothstep(.0,.21,markings));
 if(i==2) pigment=mix(pigment,vec3(.028,.042,.045),smoothstep(.98,1.28,markings));
 pigment*=1.-.42*smoothstep(.03,.28,side);
 pigment*=.2+.8*smoothstep(.02,.052,length(vec2(q.x-.55,side-.14)));
 float alpha=mix(.38,.89,1.-smoothstep(.8,1.,body));
 water=mix(water,pigment,alpha*(1.-smoothstep(.83,1.09,shape)));
 }
 }
 tilt+=wake;
 vec2 sampleUV=mirror.xy/mirror.w+tilt*vec2(.0025,.006)*(.5+.5*depth);
 vec3 reflected=texture2D(tDiffuse,clamp(sampleUV,.001,.999)).rgb;
 if(night)water*=vec3(.13,.21,.34);
 vec3 viewDir=normalize(eye);
 vec3 n=normalize(vec3(tilt.x*.046,1.,tilt.y*.063));
 float fresnel=pow(1.-clamp(dot(n,viewDir),0.,1.),4.);
 vec3 result=mix(water,reflected,(.105+.72*fresnel)*(.38+.62*depth)*(1.-.28*rain));
 result+=vec3(.48,.74,.87)*rim*(night?.035:.17);
 float glint=pow(max(0.,dot(reflect(normalize(vec3(.85,-.85,1.27)),n),viewDir)),95.);
 // Thin broken highlights follow wave crests even when the reflected sky is clear.
 float crest=sin(p.y*126.+1.5*swell-t*3.+sand*2.)+.44*sin(p.x*58.+p.y*72.+t*2.);
 float fleck=smoothstep(1.2,1.44,crest)*smoothstep(-.3,.8,swell);
 result+=vec3(.67,.92,1.)*(.13*fleck+.007*swell)*(1.-edge)*(night?.24:1.);
 result+=vec3(1.,.83,.52)*glint*(night?.14:1.55)*(1.-.9*rain);
 result*=1.-.46*smoothstep(.91,1.,shore);
 result*=texture2D(shadeMap,.5+.5*pondPoint).r;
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
  pads: Footprint[],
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
  uniforms.shadeMap!.value = keep(padShade(site, pads));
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
  let previousSeason: Season | undefined;
  const fishTime = wildlifeClock();
  return (
    elapsed: number,
    dark: boolean,
    season: Season,
    rate: number,
    rain: number,
  ) => {
    dirty ||= uniforms.night!.value !== dark || previousSeason !== season;
    previousSeason = season;
    uniforms.night!.value = dark;
    uniforms.rain!.value = rain;
    uniforms.swimRate!.value = rate;
    uniforms.phase!.value = (elapsed % 5600) / 5600;
    const fishPhase = (fishTime(elapsed, rate) % 5600) / 5600;
    uniforms.fishPhase!.value = fishPhase;
    fish.forEach((pose, i) => swim(fishPhase, i, pose));
  };
}
