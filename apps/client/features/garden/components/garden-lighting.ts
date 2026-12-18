import * as THREE from "three";

type Keep = <T extends { dispose: () => void }>(resource: T) => T;
export const terrainWidth = 6400;

export function canopyStrength(dark: boolean, sunlight: number) {
  return dark ? 0 : THREE.MathUtils.smoothstep(sunlight, 0.08, 0.95);
}

// Radius is in shadow texels. Keep the penumbra comparable across map sizes.
export function shadowRadius(
  compact: boolean,
  dark: boolean,
  sunlight: number,
) {
  const clear = compact ? 2.6 : 5;
  const diffuse = 1 - THREE.MathUtils.smoothstep(sunlight, 0.12, 1);
  return clear * (1 + 0.95 * diffuse + (dark ? 0.25 : 0));
}

// The garden has one directional sun. Three has already applied its shadow
// map to directLight here. Reuse the existing map sample for leaf thickness.
export function canopyTransmission(source: string) {
  return (
    "uniform float gardenTransmission, gardenWetness; varying float beadSeed;\n" +
    source
      .replace(
        "#include <opaque_fragment>",
        `
    #ifdef USE_MAP
      // Keep beads attached to the blade as it bends. Fade subpixel highlights.
      float beadWidth=fwidth(vMapUv.x);
      if(gardenWetness>.04+.32*beadSeed && beadWidth<.065){
        vec2 beadA=(vMapUv-vec2(.39+.15*beadSeed,.32+.13*beadSeed))*vec2(22.,26.);
        vec2 beadB=(vMapUv-vec2(.56,.62))*vec2(34.,40.);
        if(beadSeed<.55) beadB=vec2(2.);
        vec2 bead=dot(beadA,beadA)<dot(beadB,beadB)?beadA:beadB;
        float edge=dot(bead,bead);
        float coverage=(1.-smoothstep(.72,1.,edge))*max(0.,gardenWetness-.32*beadSeed)*(1.-smoothstep(.018,.065,beadWidth));
        vec2 glint=bead-vec2(-.28,.32);
        float shine=1.-smoothstep(.01,.19,dot(glint,glint));
        outgoingLight=mix(outgoingLight,outgoingLight*(.68+.54*edge)
          +vec3(.72,.89,1.)*(.04+.52*shine),coverage);
      }
    #endif
    #include <opaque_fragment>`,
      )
      .replace(
        "#include <lights_fragment_begin>",
        `#include <lights_fragment_begin>
    #if NUM_DIR_LIGHTS == 1 && defined( RE_Direct )
      // Wrap grazing sunlight around the blade and keep front faces diffuse.
      float leafBack=max(0.,(.18-dot(geometryNormal,directLight.direction)) / 1.18);
      float sunFacing=max(0.,dot(geometryViewDir,-directLight.direction));
      float thinLeaf=.74;
      #ifdef USE_MAP
        float blade=smoothstep(.22,.86,sampledDiffuseColor.b);
        float rim=smoothstep(.36,.5,abs(vMapUv.x-.5));
        thinLeaf=mix(.22,1.,blade)*(1.+.32*rim);
      #endif
      float forwardLight=sunFacing*sunFacing;
      float scatter=.18+.38*forwardLight+.44*forwardLight*forwardLight;
      vec3 transmitted=diffuseColor.rgb*vec3(1.,.91,.58);
      reflectedLight.directDiffuse+=transmitted*directLight.color
        *(gardenTransmission*leafBack*thinLeaf*scatter);
    #endif`,
      )
  );
}

// Match PlaneGeometry's UVs after rotating it onto XZ. CanvasTexture flips Y.
export function terrainPixel(x: number, z: number, size: number) {
  return [
    (x / terrainWidth + 0.5) * size,
    (z / terrainWidth + 0.5) * size,
  ] as const;
}

// Share the scene clock. A pause can freeze the wind at any phase, so compare
// against the last rendered shadow pose rather than assuming phase zero.
export function shadowRefresh(compact: boolean) {
  let last = -Infinity;
  let pose = 0;
  let lastHeading = 0;
  return (
    phase: number,
    now: number,
    moving: boolean,
    distance: number,
    intensity: number,
    frameMs: number,
    invalidated = false,
    heading = 0,
  ) => {
    if (!invalidated && pose === phase && lastHeading === heading) return false;
    const close = 1 - THREE.MathUtils.smoothstep(distance, 320, 980);
    // Reduced motion parks the plants at -1, distinct from the moving loop's first frame.
    const gust = Math.sin(Math.PI * Math.max(0, phase));
    const contrast = THREE.MathUtils.smoothstep(intensity, 0.1, 0.85);
    const detail = close * gust * contrast;
    const base = compact ? 220 : 112;
    // Keep extra passes for close, sunlit foliage and only with frame headroom.
    const busy = frameMs > (compact ? 46 : 27);
    const interval =
      base *
      (1 +
        0.6 * (1 - contrast) +
        0.28 * (1 - gust) -
        (busy ? 0 : 0.43 * detail));
    if (!invalidated && moving && phase !== 0 && now - last < interval)
      return false;
    last = now;
    pose = phase;
    lastHeading = heading;
    return true;
  };
}

export const sunDirection = new THREE.Vector3(-850, 850, -1270);

export function movingShadow(
  keep: Keep,
  windUniforms: Record<string, { value: number }>,
  deform: (source: string) => string,
  key: string,
) {
  const depth = keep(
    new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      side: THREE.DoubleSide,
    }),
  );
  depth.customProgramCacheKey = () => key;
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, windUniforms);
    shader.vertexShader = deform(shader.vertexShader);
  };
  return depth;
}

// Sample the existing sun shadow along the final stretch of each view ray.
// The ground is the endpoint, so the haze stays behind trees and foreground plants.
export function sunHaze(
  ground: THREE.MeshStandardMaterial,
  sun: THREE.DirectionalLight,
) {
  const strength = { value: 0 };
  ground.onBeforeCompile = (shader) => {
    shader.uniforms.gardenHaze = strength;
    shader.uniforms.gardenShadow = { value: sun.shadow.matrix };
    shader.fragmentShader =
      "uniform float gardenHaze;\nuniform mat4 gardenShadow;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
 if(gardenHaze>0.){
 vec3 eye=normalize(vViewPosition);
 float facing=clamp(dot(-eye,directionalLights[0].direction),0.,1.);
 float span=min(length(vViewPosition),175.);
 vec3 stepUV=(gardenShadow*vec4(eye*mat3(viewMatrix),0.)).xyz*span;
 vec3 foot=vDirectionalShadowCoord[0].xyz;
 float haze=0.;
 float jitter=interleavedGradientNoise(gl_FragCoord.xy);
 for(int i=0;i<6;i++){
 vec3 probe=foot+stepUV*((float(i)+jitter)/6.);
 // Denser mist near the ground, thinning toward the canopy.
 haze+=texture(directionalShadowMap[0],probe)*(1.5-(float(i)+jitter)/6.);
 }
 float fade=1.-smoothstep(.39,.50,max(abs(foot.x-.5),abs(foot.y-.5)));
 outgoingLight+=vec3(1.,.79,.44)*gardenHaze*fade*haze/6.*(.09+pow(facing,3.))*span/175.;
 }
 #endif
 #include <opaque_fragment>
 `,
      );
  };
  return strength;
}

// Paint in world units. One pair of maps for the entire clearing avoids a light
// per lantern and a fullscreen depth pass on each camera move.
export function groundLighting(
  keep: Keep,
  ground: THREE.MeshStandardMaterial,
  compact: boolean,
) {
  const size = compact ? 512 : 1024;
  function layer(base: string) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d")!;
    context.fillStyle = base;
    context.fillRect(0, 0, size, size);
    return { context, texture: keep(new THREE.CanvasTexture(canvas)) };
  }
  const shade = layer("white"),
    warmth = layer("black");
  ground.aoMap = shade.texture;
  ground.aoMapIntensity = 0.84;
  ground.emissiveMap = warmth.texture;
  ground.emissive.set(0xff9e3e);
  function spot(
    ctx: CanvasRenderingContext2D,
    x: number,
    z: number,
    radius: number,
    color: string,
    strength: number,
  ) {
    const [u, v] = terrainPixel(x, z, size);
    const r = (radius / terrainWidth) * size;
    const gradient = ctx.createRadialGradient(u, v, 0, u, v, r);
    gradient.addColorStop(0, color);
    if (color === "black") {
      gradient.addColorStop(0.18, color);
      gradient.addColorStop(0.55, "rgba(0,0,0,.38)");
    } else gradient.addColorStop(0.48, "rgba(255,255,255,.30)");
    gradient.addColorStop(1, "transparent");
    ctx.globalAlpha = strength;
    ctx.fillStyle = gradient;
    ctx.fillRect(u - r, v - r, 2 * r, 2 * r);
  }
  return {
    // Instances share the same world-aligned light field as the terrain.
    bindReceiver(material: THREE.MeshStandardMaterial) {
      material.emissiveMap = warmth.texture;
      material.emissive.copy(ground.emissive);
      const previous = material.onBeforeCompile;
      material.onBeforeCompile = function (shader, renderer) {
        previous.call(this, shader, renderer);
        shader.vertexShader =
          "varying float gardenHeight;\n" +
          shader.vertexShader.replace(
            "#include <project_vertex>",
            `
 #include <project_vertex>
 vec4 gardenPos=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 gardenPos=instanceMatrix*gardenPos;
 #endif
 gardenPos=modelMatrix*gardenPos;
 gardenHeight=gardenPos.y;
 vEmissiveMapUv=vec2(.5)+gardenPos.xz*vec2(1.,-1.)/${terrainWidth}.;
 `,
          );
        // Sample toward the surface normal so the lantern-facing side catches more light.
        shader.fragmentShader =
          "varying float gardenHeight;\n" +
          shader.fragmentShader.replace(
            "#include <emissivemap_fragment>",
            `
 vec3 gardenNormal=normal*mat3(viewMatrix);
 vec2 lampUv=vEmissiveMapUv+gardenNormal.xz*vec2(1.,-1.)*32./${terrainWidth}.;
 float falloff=1.-smoothstep(48.,167.,gardenHeight);
 totalEmissiveRadiance*=texture2D(emissiveMap,lampUv).rgb*falloff*(.32+.68*sqrt(diffuseColor.rgb));
 `,
          );
      };
    },
    occlude(x: number, z: number, radius: number, strength: number) {
      spot(
        shade.context,
        x,
        z,
        radius * 1.18,
        "black",
        Math.min(1, strength * 1.2),
      );
    },
    illuminate(x: number, z: number, lit: number) {
      spot(warmth.context, x, z, 190, "white", lit * 0.21);
      spot(warmth.context, x, z, 102, "white", lit * 0.55);
      spot(warmth.context, x, z, 48, "white", lit * 0.5);
    },
  };
}

// Gradient follows the world horizon through zoom and orbit.
export function skyDome(keep: Keep, scene: THREE.Scene) {
  const material = keep(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        horizon: { value: new THREE.Color() },
        zenith: { value: new THREE.Color() },
        glow: { value: new THREE.Color() },
        cloud: { value: 0 },
        drift: { value: 0 },
        cloudColor: { value: new THREE.Color() },
      },
      vertexShader: `varying vec3 direction;
 void main(){
 direction=position;
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 }`,
      fragmentShader: `varying vec3 direction;
 uniform vec3 horizon,zenith,glow;
 uniform float cloud,drift;
 uniform vec3 cloudColor;
 float hashCloud(vec2 p){
   vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
 }
 float cloudNoise(vec2 p){
   vec2 i=floor(p), f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hashCloud(i),hashCloud(i+vec2(1,0)),f.x),
              mix(hashCloud(i+vec2(0,1)),hashCloud(i+1.),f.x),f.y);
 }
 void main(){
 vec3 ray=normalize(direction);
 float facing=max(dot(ray,normalize(vec3(-.85,.85,-1.27))),0.);
 vec3 sky=mix(horizon,zenith,smoothstep(.13,.55,ray.y));
 sky+=smoothstep(.04,.3,ray.y)*glow*(.46*pow(facing,18.)+1.4*pow(facing,240.))*(1.-cloud);
 if(cloud>.001 && ray.y>-.12){
   vec2 p=ray.xz*1.65/(ray.y+.23)-vec2(drift,drift*.23);
   float density=.58*cloudNoise(p)+.29*cloudNoise(p*2.2)+.13*cloudNoise(p*5.4);
   float cover=smoothstep(.54-.4*cloud,.85-.4*cloud,density);
   sky=mix(sky,cloudColor*(1.38-1.03*density),cover*smoothstep(-.12,.025,ray.y)*min(1.,cloud*2.));
 }
 gl_FragColor=vec4(sky,1.);

 #include <colorspace_fragment>
 }`,
    }),
  );
  const dome = new THREE.Mesh(
    keep(new THREE.SphereGeometry(8200, 32, 16)),
    material,
  );
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  scene.add(dome);
  return (dark: boolean, haze: THREE.Color, cloud: number, time: number) => {
    material.uniforms.cloud!.value = cloud;
    material.uniforms.drift!.value = time * 0.000075;
    material.uniforms.cloudColor!.value.set(dark ? 0x485b80 : 0xe3ecf0);
    material.uniforms.horizon!.value.copy(haze);
    material.uniforms
      .zenith!.value.set(dark ? 0x07112b : 0x6aa7be)
      .multiplyScalar(1 - 0.48 * cloud);
    material.uniforms.glow!.value.set(dark ? 0x526d99 : 0xffcd77);
  };
}

// Match the screen-space light shafts to the direction of the key light.
export function shaftPosition(azimuth: number) {
  const angle = azimuth + Math.atan2(sunDirection.x, -sunDirection.z);
  return {
    left: 50 + Math.sin(angle) * 67,
    opacity: THREE.MathUtils.smoothstep(Math.cos(angle), 0.05, 0.78),
  };
}

export function lanternPaper() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#27190e";
  ctx.fillRect(0, 0, 128, 128);
  const paper = ctx.createRadialGradient(64, 64, 4, 64, 64, 77);
  paper.addColorStop(0, "#fffbe0");
  paper.addColorStop(1, "#db924d");
  ctx.fillStyle = paper;
  ctx.fillRect(9, 7, 110, 114);
  // Fine fibers in the paper diffuse the warm light between the wooden ribs.
  ctx.fillStyle = "#fbe7be42";
  for (let i = 0; i < 170; i++) {
    const x = 9 + ((i * 37) % 107),
      y = 7 + ((i * 71) % 107);
    ctx.fillRect(x, y, 0.85, 2 + (i % 6));
  }
  ctx.fillStyle = "#4d260f88";
  for (let y = 25; y < 120; y += 20) ctx.fillRect(9, y, 110, 2);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
