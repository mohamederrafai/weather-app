import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { WeatherCityView } from "@/components/weather-city-view";
import { weatherQueryKey } from "@/lib/weather-query-key";
import { fetchWeatherByCity, type Units } from "@/lib/weather";

type PageProps = {
  params: Promise<{ city: string }>;
  searchParams: Promise<{ unit?: string }>;
};

export default async function CityPage({ params, searchParams }: PageProps) {
  const { city } = await params;
  const currentSearchParams = await searchParams;
  const units: Units = currentSearchParams.unit === "f" ? "imperial" : "metric";
  const decodedCity = decodeURIComponent(city);

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
      },
    },
  });

  await queryClient.prefetchQuery({
    queryKey: weatherQueryKey(decodedCity, units),
    queryFn: () => fetchWeatherByCity(decodedCity, units),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <WeatherCityView city={decodedCity} />
    </HydrationBoundary>
  );
}
