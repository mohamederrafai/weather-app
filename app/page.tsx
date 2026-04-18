import { CitySearchForm } from "@/components/city-search-form";
import { FavoritesPanel } from "@/components/favorites-panel";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6">
      <section className="fade-in-up rounded-3xl bg-gradient-to-r from-sky-600 to-blue-700 p-8 text-white shadow-lg">
        
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Application Meteo Multi-Villes</h1>
        {/* 
        <p className="mt-3 max-w-2xl text-sky-50">
          Recherche une ville pour afficher la meteo actuelle et les previsions sur 5 jours.
          Donnees fournies par OpenWeatherMap.
        </p>
        */}
        <div className="mt-6">
          <CitySearchForm />
        </div>
      </section>

      <FavoritesPanel />

    
    </main>
  );
}