import * as THREE from "three";

type Visitor = "bird" | "bee" | "butterfly";

// Read the last completed frame so flock ordering never changes a reaction.
// Allocate one record per animal, independent of flower and tree counts.
export function wildlifeInteractions() {
  const visitors: {
    previous: THREE.Vector3;
    current: THREE.Vector3;
    seen: boolean;
    visible: boolean;
    offset: THREE.Vector3;
    turn: number;
  }[] = [];
  const targets: Record<Visitor, typeof visitors> = {
    bird: [],
    butterfly: [],
    bee: [],
  };
  let blend = 0;
  return {
    begin(delta: number, dark: boolean) {
      const reset = delta < 0 || dark;
      blend = 1 - Math.exp(-Math.max(0, delta) / 155);
      for (const v of visitors) {
        v.seen = !reset && v.visible;
        v.previous.copy(v.current);
        v.visible = false;
        if (!v.seen) {
          v.offset.set(0, 0, 0);
          v.turn = 0;
        }
      }
    },
    register(kind: Visitor) {
      const self = {
        previous: new THREE.Vector3(),
        current: new THREE.Vector3(),
        seen: false,
        visible: false,
        offset: new THREE.Vector3(),
        turn: 0,
      };
      visitors.push(self);
      if (kind === "bird") targets.butterfly.push(self);
      else {
        targets.bird.push(self);
        if (kind === "butterfly") targets.bee.push(self);
      }
      const candidates = targets[kind];
      const radius = kind === "bird" ? 98 : kind === "butterfly" ? 78 : 33;

      const desired = new THREE.Vector3();
      return (actor: THREE.Object3D, active: number) => {
        let nearest: THREE.Vector3 | undefined;
        let distance = radius * radius;
        for (const other of candidates) {
          if (!other.seen) continue;
          const d = actor.position.distanceToSquared(other.previous);
          if (d < distance) {
            distance = d;
            nearest = other.previous;
          }
        }

        desired.set(0, 0, 0);
        let turn = 0;
        if (nearest) {
          const strength =
            1 -
            THREE.MathUtils.smoothstep(
              Math.sqrt(distance),
              radius * 0.22,
              radius,
            );
          const dx = actor.position.x - nearest.x,
            dz = actor.position.z - nearest.z;
          if (kind === "bird") {
            const angle = Math.atan2(-dx, -dz) - actor.rotation.y;
            turn =
              THREE.MathUtils.clamp(
                Math.atan2(Math.sin(angle), Math.cos(angle)),
                -0.7,
                0.7,
              ) * strength;
          } else {
            const reach =
              ((kind === "bee" ? 10 : 24) * strength) /
              Math.max(5, Math.hypot(dx, dz));
            desired.set(
              dx * reach,
              (kind === "bee" ? 16 : 21) * strength,
              dz * reach,
            );
          }
        }
        self.turn += (turn - self.turn) * blend;
        self.offset.lerp(desired, blend);
        if (kind === "bird") actor.rotation.y += self.turn * (1 - active);
        else actor.position.add(self.offset);
        self.visible = true;
        self.current.copy(actor.position);
        return Math.max(
          active,
          THREE.MathUtils.smoothstep(self.offset.y, 0, 10),
        );
      };
    },
  };
}

export type WildlifeInteractions = ReturnType<typeof wildlifeInteractions>;
