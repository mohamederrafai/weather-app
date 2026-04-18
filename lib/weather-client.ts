import type { Units, WeatherData } from "./weather";

export async function fetchWeatherClient(city: string, units: Units): Promise<WeatherData> {
  const params = new URLSearchParams({ city, units });
  const response = await fetch(`/api/weather?${params.toString()}`);

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Unable to load weather data.");
  }

  return (await response.json()) as WeatherData;
}
