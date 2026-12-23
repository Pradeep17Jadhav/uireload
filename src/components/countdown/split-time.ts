import type { CountdownUnit } from "./countdown.types";

const ORDER: readonly CountdownUnit[] = ["days", "hours", "minutes", "seconds"];
const LENGTH: Record<CountdownUnit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

/** From the largest unit a time needs down to seconds, with minutes always there. */
export function neededUnits(seconds: number): CountdownUnit[] {
  const first = ORDER.findIndex((unit) => seconds >= LENGTH[unit]);
  return ORDER.slice(first === -1 ? 2 : Math.min(first, 2));
}

/** A time in these units, largest first. What a missing unit would hold goes to the next one. */
export function splitTime(
  seconds: number,
  units: readonly CountdownUnit[]
): { unit: CountdownUnit; amount: number }[] {
  let rest = Math.max(0, Math.floor(seconds));
  return ORDER.filter((unit) => units.includes(unit)).map((unit) => {
    const amount = Math.floor(rest / LENGTH[unit]);
    rest -= amount * LENGTH[unit];
    return { unit, amount };
  });
}
