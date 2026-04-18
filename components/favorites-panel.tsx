"use client";

import Link from "next/link";
import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "weather:favorites";
const CHANGE_EVENT = "weather-favorites-changed";

function normalizeCity(city: string) {
  return city.trim().toLowerCase();
}

function readSerializedFavorites(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(onStoreChange: () => void) {
  const onStorage = () => onStoreChange();
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onStorage);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onStorage);
  };
}

function getServerSnapshot() {
  return "[]";
}

function parseFavorites(serialized: string): string[] {
  try {
    const parsed = JSON.parse(serialized) as unknown;
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function useFavoriteCities() {
  const serialized = useSyncExternalStore(subscribe, readSerializedFavorites, getServerSnapshot);

  const favorites = useMemo(() => parseFavorites(serialized), [serialized]);

  const setFavorites = useCallback((updater: (previous: string[]) => string[]) => {
    const previous = parseFavorites(readSerializedFavorites());
    const next = updater(previous);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  function toggleFavorite(city: string) {
    setFavorites((previous) => {
      const key = normalizeCity(city);
      const alreadyExists = previous.some((item) => normalizeCity(item) === key);
      if (alreadyExists) return previous.filter((item) => normalizeCity(item) !== key);
      return [city.trim(), ...previous].slice(0, 8);
    });
  }

  function isFavorite(city: string) {
    const key = normalizeCity(city);
    return favorites.some((item) => normalizeCity(item) === key);
  }

  return { favorites, isFavorite, toggleFavorite };
}

export function FavoritesPanel() {
  const { favorites } = useFavoriteCities();
  const hasFavorites = useMemo(() => favorites.length > 0, [favorites]);

  return (
    <section className="card-hover fade-in rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Villes favorites</h2>
      {!hasFavorites ? (
        <p className="mt-2 text-sm text-slate-600">
          Ajoute des villes depuis la page meteo pour les retrouver ici.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {favorites.map((city) => (
            <Link
              key={city}
              href={`/ville/${encodeURIComponent(city)}`}
              className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-sm font-medium text-sky-700 transition hover:-translate-y-0.5 hover:bg-sky-100"
            >
              {city}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
