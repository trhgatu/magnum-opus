import type * as THREE from "three";

// Use the same offset for the color, relief and roughness of each stone.
export function rockSurface(
  material: THREE.MeshStandardMaterial,
  rain: { value: number },
) {
  const previous = material.onBeforeCompile;
  material.customProgramCacheKey = () => "garden-rock";
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.uniforms.rockRain = rain;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <uv_vertex>",
      `
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        vec2 rockOffset=fract(instanceMatrix[3].xz*vec2(.037,.061));
        vMapUv+=rockOffset;
        vBumpMapUv+=rockOffset;
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv+=rockOffset;
        #endif
      #endif
    `,
    );
    shader.fragmentShader =
      "uniform float rockRain;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
      float nearRock=1.-smoothstep(220.,1100.,length(vViewPosition));
      float mineral=sampledDiffuseColor.r;
      float quartz=sampledDiffuseColor.a*nearRock;
      float cover=smoothstep(.0,.045,vColor.g-vColor.r);
      float lichen=cover*smoothstep(.52,.88,mineral);
      float wet=rockRain*(1.-.68*lichen);
      vec3 mottling=mix(vec3(.79,.76,.73),vec3(1.18,1.17,1.15),smoothstep(.52,1.,mineral));
      diffuseColor.rgb*=mix(vec3(1.),mottling,nearRock);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.77,1.14,.62),lichen*nearRock);
      diffuseColor.rgb+=vec3(.115,.11,.095)*quartz*(1.-cover);
      diffuseColor.rgb*=1.-wet*(.22+.16*(1.-mineral));
      roughnessFactor=clamp(roughnessFactor+.16*lichen-.1*quartz-.39*wet,.26,.98);
      `,
      );
  };
}
