"use client";

import { useQuery } from "@tanstack/react-query";
import { getForecast } from "@/services/weatherApi";

export const useForecast = (city: string, unit: "metric" | "imperial") => {
  return useQuery({
    queryKey: ["forecast", city, unit],
    queryFn: () => getForecast(city, unit),
    enabled: !!city,
  });
};