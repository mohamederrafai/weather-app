export type Units = "metric" | "imperial";

type OwmWeatherBlock = {
  description: string;
  icon: string;
};

type OwmMainBlock = {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
};

type OwmWindBlock = {
  speed: number;
};

type OwmCurrentResponse = {
  name: string;
  dt: number;
  weather: OwmWeatherBlock[];
  main: OwmMainBlock;
  wind: OwmWindBlock;
  sys: { country: string };
};

type OwmForecastItem = {
  dt: number;
  dt_txt: string;
  main: OwmMainBlock;
  weather: OwmWeatherBlock[];
};

type OwmForecastResponse = {
  list: OwmForecastItem[];
};

export type WeatherData = {
  current: {
    city: string;
    country: string;
    timestamp: number;
    description: string;
    icon: string;
    temp: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
  };
  forecast: Array<{
    date: string;
    tempMin: number;
    tempMax: number;
    description: string;
    icon: string;
  }>;
};

type GeocodeResult = {
  lat: number;
  lon: number;
  name: string;
  country: string;
};

const OWM_BASE_URL = "https://api.openweathermap.org";

function getApiKey() {
  const apiKey =
    process.env.OPENWEATHER_API_KEY ?? process.env.NEXT_PUBLIC_WEATHER_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Cle API manquante: definis OPENWEATHER_API_KEY ou NEXT_PUBLIC_WEATHER_API_KEY dans .env.local puis redemarre le serveur (npm run dev).",
    );
  }
  return apiKey;
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`OpenWeatherMap request failed (${response.status}).`);
  }
  return (await response.json()) as T;
}

async function geocodeCity(city: string): Promise<GeocodeResult> {
  const apiKey = getApiKey();
  const q = encodeURIComponent(city);
  const url = `${OWM_BASE_URL}/geo/1.0/direct?q=${q}&limit=1&appid=${apiKey}`;
  const results = await getJson<GeocodeResult[]>(url);
  if (!results.length) {
    throw new Error(`No city found for "${city}".`);
  }
  return results[0];
}

function buildForecast(items: OwmForecastItem[]) {
  const byDate = new Map<string, OwmForecastItem[]>();

  for (const item of items) {
    const day = item.dt_txt.split(" ")[0];
    if (!byDate.has(day)) {
      byDate.set(day, []);
    }
    byDate.get(day)?.push(item);
  }

  const today = new Date().toISOString().split("T")[0];
  const days = [...byDate.entries()]
    .filter(([day]) => day >= today)
    .slice(0, 5);

  return days.map(([date, entries]) => {
    const target = entries.find((entry) => entry.dt_txt.includes("12:00:00")) ?? entries[0];
    const temps = entries.map((entry) => entry.main.temp);

    return {
      date,
      tempMin: Math.min(...temps),
      tempMax: Math.max(...temps),
      description: target.weather[0]?.description ?? "N/A",
      icon: target.weather[0]?.icon ?? "01d",
    };
  });
}

export async function fetchWeatherByCity(city: string, units: Units): Promise<WeatherData> {
  const trimmed = city.trim();
  if (!trimmed) {
    throw new Error("City is required.");
  }

  const apiKey = getApiKey();
  const location = await geocodeCity(trimmed);

  const params = `lat=${location.lat}&lon=${location.lon}&appid=${apiKey}&units=${units}&lang=fr`;
  const currentUrl = `${OWM_BASE_URL}/data/2.5/weather?${params}`;
  const forecastUrl = `${OWM_BASE_URL}/data/2.5/forecast?${params}`;

  const [current, forecast] = await Promise.all([
    getJson<OwmCurrentResponse>(currentUrl),
    getJson<OwmForecastResponse>(forecastUrl),
  ]);

  return {
    current: {
      city: current.name || location.name,
      country: current.sys.country || location.country,
      timestamp: current.dt,
      description: current.weather[0]?.description ?? "N/A",
      icon: current.weather[0]?.icon ?? "01d",
      temp: current.main.temp,
      feelsLike: current.main.feels_like,
      humidity: current.main.humidity,
      windSpeed: current.wind.speed,
    },
    forecast: buildForecast(forecast.list),
  };
}
