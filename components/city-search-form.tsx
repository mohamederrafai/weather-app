"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function CitySearchForm({ initialCity = "" }: { initialCity?: string }) {
  const [city, setCity] = useState(initialCity);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const isDisabled = !city.trim();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) {
      return;
    }
    startTransition(() => {
      router.push(`/ville/${encodeURIComponent(trimmed)}`);
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-3 sm:flex-row">
      <input
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Ex: Paris, Rabat, Montreal..."
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none ring-sky-200 transition focus:border-sky-500 focus:ring-2"
      />
      <button
        type="submit"
        disabled={isDisabled || isPending}
        className="rounded-xl bg-sky-600 px-5 py-3 font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isPending ? "Ouverture..." : "Rechercher"}
      </button>
    </form>
  );
}
