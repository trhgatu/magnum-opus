// Phase advances with the weather clock. A negative phase parks the vegetation
// without resetting the clock used by airborne leaves and lanterns.
export function windPhase(phase: number, reduced: boolean) {
  return reduced ? -1 : phase;
}

// The same vertex functions run in the colour and directional shadow passes.
// Integer harmonics keep position and velocity continuous across each cycle.
export const windShader = `
uniform float gardenBreeze;
uniform float gardenWetness;
uniform float gardenWindStrength;
float gustAt(vec2 point, float lag) {
  return 6.28318530718*gardenBreeze-dot(point,vec2(.012,.00384))-lag;
}
float windForce(float phase) {
  float gust=.5-.5*cos(phase);
  return step(0.,gardenBreeze)*gardenWindStrength*(.14+.86*gust*gust);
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
  mat3 axes=mat3(shootFrame);
  vec3 lengths2=vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
  vec3 push=vec3(1.,0.,.32)*sqrt(lengths2.x)*bend;
  push.y-=gardenWetness*sqrt(lengths2.y)*max(position.y,0.)*max(position.y,0.)*${grass ? ".105" : ".054"};
  transformed+=(push*axes)/max(lengths2,vec3(.00001));
  `;
}
