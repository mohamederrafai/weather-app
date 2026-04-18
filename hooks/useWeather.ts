"use client";

import { useQuery } from "@tanstack/react-query";
import { getWeather } from "@/services/weatherApi";

export const useWeather = (
  city: string,
  unit: "metric" | "imperial"
) => {
  return useQuery({
    queryKey: ["weather", city, unit],
    queryFn: () => getWeather(city, unit),
    enabled: !!city,
  });
};




