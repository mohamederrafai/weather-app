import type { Units } from "./weather";

export function weatherQueryKey(city: string, units: Units) {
  return ["weather", city.trim().toLowerCase(), units] as const;
}
