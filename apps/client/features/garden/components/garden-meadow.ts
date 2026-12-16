export type Footprint = { x: number; z: number; radius: number };

// Includes the spread of the roots and the outward bend of the tallest blade.
export const tuftRadius = 16;
export const maxTufts = 2400;
const spacing = tuftRadius * 2;

export function sampleMeadow(
  random: () => number,
  obstacles: Footprint[],
  layer: "tuft" | "turf" = "tuft",
) {
  // Poisson disk sampling by bounded dart throwing. Index discs in every cell
  // touched by their clearance zone so each candidate needs only one lookup.
  const cells = new Map<string, Footprint[]>();
  const cell = (n: number) => Math.floor(n / spacing);
  const key = (i: number, j: number) => i + "," + j;
  function reserve(disc: Footprint) {
    const { x, z, radius } = disc;
    const reach = radius + tuftRadius;
    for (let i = cell(x - reach); i <= cell(x + reach); i++) {
      for (let j = cell(z - reach); j <= cell(z + reach); j++) {
        const id = key(i, j);
        const list = cells.get(id);
        if (list) list.push(disc);
        else cells.set(id, [disc]);
      }
    }
  }
  obstacles.forEach(reserve);
  const tufts: Footprint[] = [];
  for (
    let attempt = 0;
    attempt < maxTufts * 4 && tufts.length < maxTufts;
    attempt++
  ) {
    const angle = random() * 2 * Math.PI;
    const r = Math.sqrt(random()) * 1300;
    const x = r * Math.sin(angle),
      z = r * Math.cos(angle);
    const density =
      0.46 +
      0.41 * Math.sin(x / 115 + z / 57) +
      0.36 * Math.cos(z / 89 - x / 45);
    if (random() > (layer === "tuft" ? density : 0.85 - density * 0.5))
      continue;
    const near = cells.get(key(cell(x), cell(z)));
    if (
      near?.some(
        (d) => (d.x - x) ** 2 + (d.z - z) ** 2 < (d.radius + tuftRadius) ** 2,
      )
    )
      continue;
    const tuft = { x, z, radius: tuftRadius };
    reserve(tuft);
    tufts.push(tuft);
  }
  return tufts;
}
