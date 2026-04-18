
import axios from "axios";

const API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY;

// WEATHER CURRENT
export const getWeather = async (
  city: string,
  unit: "metric" | "imperial"
) => {
  const response = await axios.get(
    "https://api.openweathermap.org/data/2.5/weather",
    {
      params: {
        q: city,
        appid: API_KEY,
        units: unit,
      },
    }
  );

  return response.data;
};

// FORECAST
export const getForecast = async (
  city: string,
  unit: "metric" | "imperial"
) => {
  const response = await axios.get(
    "https://api.openweathermap.org/data/2.5/forecast",
    {
      params: {
        q: city,
        appid: API_KEY,
        units: unit,
      },
    }
  );

  return response.data;
};