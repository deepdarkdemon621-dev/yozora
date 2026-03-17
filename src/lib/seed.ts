export type Seed = number;

export function getSeedFromTime(date: Date): Seed {
  const timestamp = date.getTime();

  if (Number.isNaN(timestamp)) {
    throw new Error("Invalid date provided");
  }

  return timestamp;
}

export function generateSeed(): Seed {
  return getSeedFromTime(new Date());
}
