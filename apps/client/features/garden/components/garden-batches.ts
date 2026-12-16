import * as THREE from "three";

// Only static tree parts. Keep selection meshes, tags and lanterns independent.
export function batchTrees(scene: THREE.Scene, groups: THREE.Group[]) {
  const batches = new Map<string, THREE.InstancedMesh[]>();
  for (const group of groups) {
    group.updateMatrixWorld();
    const cell =
      Math.round(group.position.x / 720) +
      "," +
      Math.round(group.position.z / 720);
    for (const mesh of group.children) {
      if (!(mesh instanceof THREE.InstancedMesh) || !mesh.count) continue;
      const key = [
        cell,
        mesh.geometry.uuid,
        mesh.material.uuid,
        mesh.castShadow,
        mesh.receiveShadow,
        !!mesh.instanceColor,
      ].join("/");
      const list = batches.get(key) ?? [];
      list.push(mesh);
      batches.set(key, list);
    }
  }
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  for (const list of batches.values()) {
    const first = list[0]!;
    if (list.length < 2) continue;
    const batch = new THREE.InstancedMesh(
      first.geometry,
      first.material,
      list.reduce((sum, mesh) => sum + mesh.count, 0),
    );
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    let index = 0;
    for (const mesh of list) {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        batch.setMatrixAt(index, matrix.premultiply(mesh.matrixWorld));
        if (mesh.instanceColor) {
          mesh.getColorAt(i, color);
          batch.setColorAt(index, color);
        }
        index++;
      }
      mesh.removeFromParent();
      mesh.dispose();
    }
    scene.add(batch);
  }
}
