// Phase advances with the weather clock. A negative phase parks the vegetation
// without resetting the clock used by airborne leaves and lanterns.
export function windPhase(phase: number, reduced: boolean) {
  return reduced ? -1 : phase;
}

// Turn slowly across three gusts. Keep the travelling wave on its mean
// heading so a change of direction cannot sweep distant plants out of phase.
export function crosswind(cycles: number) {
  const angle = (2 * Math.PI * cycles) / 3;
  return 0.32 + 0.24 * Math.sin(angle) + 0.08 * Math.sin(2 * angle);
}

// The same vertex functions run in the colour and directional shadow passes.
// Integer harmonics keep position and velocity continuous across each cycle.
export const windShader = `
uniform float gardenBreeze;
uniform float gardenWetness;
uniform float gardenWindStrength;
uniform float gardenCrosswind;
vec3 windPush(float bend) {
  return vec3(bend,0.,gardenCrosswind*bend);
}
float gustAt(vec2 point, float lag) {
  return 6.28318530718*gardenBreeze-dot(point,vec2(.012,.00384))-lag;
}
float windForce(float phase) {
  float gust=.5-.5*cos(phase);
  return step(0.,gardenBreeze)*gardenWindStrength*(.14+.86*gust*gust);
}
// Undo the instance rotation and scale so all shoots bend downwind.
vec3 localPush(mat3 axes, vec3 push) {
  vec3 lengths2=vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
  return (push*axes)/max(lengths2,vec3(.00001));
}
`;

export function shootWind(grass: boolean, sway: string) {
  return `
  mat4 shootFrame=modelMatrix*instanceMatrix;
  float phase=gustAt(shootFrame[3].xz,${grass ? ".0" : ".28"});
  float flutter=sin(phase*${grass ? "4." : "3."}+.31*shootFrame[0].x);
  float bend=windForce(phase)*(.86+.28*flutter)*${sway};
  // Project a common world direction back onto each rotated shoot. Keep the
  // displacement proportional to blade width even on tall, narrow instances.
  vec3 push=windPush(length(shootFrame[0].xyz)*bend);
  push.y-=gardenWetness*length(shootFrame[1].xyz)*max(position.y,0.)*max(position.y,0.)*${grass ? ".105" : ".054"};
  transformed+=localPush(mat3(shootFrame),push);
  `;
}
