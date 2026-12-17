import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { mineralMap } from "./garden-botany";
import { rockSurface } from "./garden-rock";
import { weatheredRock } from "./garden-understory";
import { updateDetail } from "./garden-landscape";

describe("rock materials", () => {
  it.each([true, false])(
    "keeps the seam smooth at both distances (shore %s)",
    (shore) => {
      const near = weatheredRock(shore),
        far = weatheredRock(shore, true);
      expect(far.index!.count).toBeLessThan(near.index!.count / 3);
      for (const geometry of [near, far]) {
        const { widthSegments: w, heightSegments: h } = geometry.parameters;
        const normals = geometry.getAttribute("normal");
        for (let row = 1; row < h; row++) {
          const i = row * (w + 1);
          const normal = new THREE.Vector3().fromBufferAttribute(normals, i);
          expect(normal.length()).toBeCloseTo(1);
          expect(normal).toEqual(
            new THREE.Vector3().fromBufferAttribute(normals, i + w),
          );
        }
        geometry.dispose();
      }
    },
  );

  it("preserves instances and refreshes shadow bounds only on a detail switch", () => {
    const near = weatheredRock(),
      far = weatheredRock(false, true);
    const mesh = new THREE.InstancedMesh(far, new THREE.MeshBasicMaterial(), 1);
    mesh.castShadow = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
    const matrices = mesh.instanceMatrix;
    const entry = { mesh, near, far };
    expect(updateDetail(entry, 850)).toBe(false);
    expect(mesh.boundingSphere).not.toBeNull();
    expect(updateDetail(entry, 790)).toBe(true);
    expect(mesh.boundingSphere).toBeNull();
    expect(mesh.boundingBox).toBeNull();
    expect(updateDetail(entry, 850)).toBe(false);
    expect(mesh.geometry).toBe(near);
    expect(updateDetail(entry, 910)).toBe(true);
    expect(mesh.geometry).toBe(far);
    expect(mesh.instanceMatrix).toBe(matrices);
    mesh.dispose();
    mesh.material.dispose();
    near.dispose();
    far.dispose();
  });
  it("packs thin veins into the shared mineral texture without changing grey relief", () => {
    const map = mineralMap(() => 0.5);
    const data = map.image.data;
    if (!data) throw new Error("Missing mineral texture pixels");
    let quartz = 0,
      base = 0,
      edges = 0,
      grey = true;
    for (let i = 0; i < data.length; i += 4) {
      grey &&= data[i] === 200 && data[i + 1] === 200 && data[i + 2] === 200;
      if (data[i + 3] === 0) base++;
      else if (data[i + 3] === 255) quartz++;
      else edges++;
    }
    expect(grey).toBe(true);
    expect(base).toBeGreaterThan(0.85 * 256 * 256);
    expect(quartz).toBeGreaterThan(0);
    expect(edges).toBeGreaterThan(0);
    map.dispose();
  });

  it("adds moss around the waterline without moving the shoreline", () => {
    const dry = weatheredRock(),
      shore = weatheredRock(true);
    const colors = dry.getAttribute("color"),
      wet = shore.getAttribute("color");
    const pos = dry.getAttribute("position");
    expect(shore.getAttribute("position").array).toEqual(pos.array);
    let changed = 0;
    for (let i = 0; i < pos.count; i++) {
      if (colors.getX(i) === wet.getX(i)) continue;
      expect(pos.getY(i)).toBeLessThan(0.86);
      expect(wet.getY(i) - wet.getX(i)).toBeGreaterThan(
        colors.getY(i) - colors.getX(i),
      );
      changed++;
    }
    expect(changed).toBeGreaterThan(0);
    dry.dispose();
    shore.dispose();
  });

  it("updates rain without recompiling or adding a texture lookup", () => {
    const material = new THREE.MeshStandardMaterial();
    const rain = { value: 0 };
    rockSurface(material, rain);
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.standard.vertexShader,
      fragmentShader: THREE.ShaderLib.standard.fragmentShader,
    } as Parameters<typeof material.onBeforeCompile>[0];
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    rain.value = 1;
    expect(shader.uniforms.rockRain!.value).toBe(1);
    expect(shader.fragmentShader).toContain("sampledDiffuseColor.a");
    expect(shader.fragmentShader.match(/texture2D\(/g)).toEqual(
      THREE.ShaderLib.standard.fragmentShader.match(/texture2D\(/g),
    );
    material.dispose();
  });
});
