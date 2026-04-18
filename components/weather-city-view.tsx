"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { fetchWeatherClient } from "@/lib/weather-client";
import { weatherQueryKey } from "@/lib/weather-query-key";
import type { Units } from "@/lib/weather";
import { CitySearchForm } from "./city-search-form";
import { useFavoriteCities } from "./favorites-panel";

function iconUrl(icon: string) {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}
function unitLabel(units: Units) {
  return units === "metric" ? "C" : "F";
}
function windLabel(units: Units) {
  return units === "metric" ? "m/s" : "mph";
}
function getCacheLabel(updatedAt: number) {
  const ageInSeconds = Math.max(0, Math.round((Date.now() - updatedAt) / 1000));
  if (ageInSeconds < 5) return "donnees fraiches";
  if (ageInSeconds < 60) return `cache (${ageInSeconds}s)`;
  return `cache (${Math.round(ageInSeconds / 60)}min)`;
}

function WeatherSkeleton() {
  return (
    <section className="fade-in rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="skeleton h-4 w-28 rounded-md" />
          <div className="skeleton h-8 w-52 rounded-md" />
          <div className="skeleton h-5 w-40 rounded-md" />
        </div>
        <div className="skeleton h-20 w-32 rounded-xl" />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="rounded-xl bg-slate-50 p-4">
            <div className="skeleton h-3 w-20 rounded-md" />
            <div className="skeleton mt-2 h-6 w-24 rounded-md" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function WeatherCityView({ city }: { city: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const units: Units = searchParams.get("unit") === "f" ? "imperial" : "metric";
  const { isFavorite, toggleFavorite } = useFavoriteCities();

  const weatherQuery = useQuery({
    queryKey: weatherQueryKey(city, units),
    queryFn: () => fetchWeatherClient(city, units),
  });
  const cacheLabel =
    weatherQuery.dataUpdatedAt > 0 ? getCacheLabel(weatherQuery.dataUpdatedAt) : "chargement";
  const cacheBadgeText =
    weatherQuery.isFetching ? "Mise a jour..." : `React Query: ${cacheLabel}`;

  function switchUnits(next: Units) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("unit", next === "imperial" ? "f" : "c");
    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="fade-in-up space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Application Meteo Multi-Villes</h1>
        <CitySearchForm initialCity={city} />
      </header>

      <div className="fade-in flex flex-wrap items-center gap-3">
        <button
          onClick={() => switchUnits("metric")}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            units === "metric" ? "bg-slate-900 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          Celsius (C)
        </button>
        <button
          onClick={() => switchUnits("imperial")}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            units === "imperial" ? "bg-slate-900 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          Fahrenheit (F)
        </button>
        <button
          onClick={() => toggleFavorite(city)}
          className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
            isFavorite(city)
              ? "border-amber-400 bg-amber-100 text-amber-800"
              : "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
          }`}
        >
          {isFavorite(city) ? "Favori enregistre" : "Ajouter aux favoris"}
        </button>
        <span
          className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"
          suppressHydrationWarning
        >
          {cacheBadgeText}
        </span>
      </div>

      {weatherQuery.isPending && <WeatherSkeleton />}

      {weatherQuery.isError && (
        <section className="fade-in rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
          <p className="font-semibold">Impossible de charger les donnees meteo.</p>
          <p className="mt-1 text-sm">{(weatherQuery.error as Error).message}</p>
        </section>
      )}

      {weatherQuery.data && (
        <>
          <section className="card-hover fade-in-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-sky-700">Meteo actuelle</p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {weatherQuery.data.current.city}, {weatherQuery.data.current.country}
                </h2>
                <p className="mt-1 capitalize text-slate-700">{weatherQuery.data.current.description}</p>
                <p className="mt-1 text-xs text-slate-500" suppressHydrationWarning>
                  Derniere mise a jour: {new Date(weatherQuery.data.current.timestamp * 1000).toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <div className="pulse-soft flex items-center gap-2">
                <Image src={iconUrl(weatherQuery.data.current.icon)} alt="Weather icon" width={70} height={70} />
                <p className="text-4xl font-bold text-slate-900">
                  {Math.round(weatherQuery.data.current.temp)} deg {unitLabel(units)}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="card-hover rounded-xl bg-slate-50 p-4">
                <p className="text-xs uppercase text-slate-500">Ressenti</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {Math.round(weatherQuery.data.current.feelsLike)} deg {unitLabel(units)}
                </p>
              </div>
              <div className="card-hover rounded-xl bg-slate-50 p-4">
                <p className="text-xs uppercase text-slate-500">Humidite</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{weatherQuery.data.current.humidity}%</p>
              </div>
              <div className="card-hover rounded-xl bg-slate-50 p-4">
                <p className="text-xs uppercase text-slate-500">Vent</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {weatherQuery.data.current.windSpeed} {windLabel(units)}
                </p>
              </div>
            </div>
          </section>

          <section className="card-hover fade-in-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-900">Previsions 5 jours</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {weatherQuery.data.forecast.map((day, index) => (
                <article
                  key={day.date}
                  className="card-hover fade-in-up rounded-xl border border-slate-200 p-4"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <p className="text-sm font-medium text-slate-600">{day.date}</p>
                  <Image src={iconUrl(day.icon)} alt="Forecast icon" width={52} height={52} />
                  <p className="capitalize text-sm text-slate-700">{day.description}</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {Math.round(day.tempMax)} deg / {Math.round(day.tempMin)} deg {unitLabel(units)}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
