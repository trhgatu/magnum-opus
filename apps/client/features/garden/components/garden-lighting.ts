import * as THREE from "three";

type Keep = <T extends { dispose: () => void }>(resource: T) => T;
export const terrainWidth = 6400;

// Match PlaneGeometry's UVs after rotating it onto XZ. CanvasTexture flips Y.
export function terrainPixel(x: number, z: number, size: number) {
  return [
    (x / terrainWidth + 0.5) * size,
    (z / terrainWidth + 0.5) * size,
  ] as const;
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
  ground.aoMapIntensity = 1;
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
    if (color === "black") gradient.addColorStop(0.32, color);
    else gradient.addColorStop(0.48, "rgba(255,255,255,.30)");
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
        shader.vertexShader = shader.vertexShader.replace(
          "#include <project_vertex>",
          `
 #include <project_vertex>
 #if defined(USE_INSTANCING) && defined(USE_EMISSIVEMAP)
 vec3 gardenPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 vEmissiveMapUv=vec2(.5)+gardenPos.xz*vec2(1.,-1.)/${terrainWidth}.;
 #endif
 `,
        );
      };
    },
    occlude(x: number, z: number, radius: number, strength: number) {
      spot(shade.context, x, z, radius, "black", strength);
    },
    illuminate(x: number, z: number, lit: number) {
      spot(warmth.context, x, z, 128, "white", lit * 0.4);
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
      },
      vertexShader: `varying vec3 direction;
 void main(){
 direction=position;
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 }`,
      fragmentShader: `varying vec3 direction;
 uniform vec3 horizon,zenith,glow;
 void main(){
 vec3 ray=normalize(direction);
 float facing=max(dot(ray,normalize(vec3(-.5,.31,-1.))),0.);
 vec3 sky=mix(horizon,zenith,smoothstep(.13,.55,ray.y));
 sky+=smoothstep(.04,.3,ray.y)*glow*(.46*pow(facing,18.)+1.4*pow(facing,240.));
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
  return (dark: boolean, haze: THREE.Color) => {
    material.uniforms.horizon!.value.copy(haze);
    material.uniforms.zenith!.value.set(dark ? 0x07112b : 0x6aa7be);
    material.uniforms.glow!.value.set(dark ? 0x526d99 : 0xffcd77);
  };
}

// Match the screen-space light shafts to the direction of the key light.
export function shaftPosition(azimuth: number) {
  const angle = azimuth + Math.atan2(-850, 1270);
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
