import Image from "next/image";

type DayForecast = {
  day: string;
  date: string;
  icon: string;
  max: number;
  min: number;
  wind: number;
};

export default function Forecast5Days({ data }: { data: DayForecast[] }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-md">
      <h2 className="text-lg font-semibold mb-4">Prévisions sur 5 jours</h2>

      <div className="flex justify-between gap-3 overflow-x-auto">
        {data.map((d, i) => (
          <div
            key={i}
            className="flex flex-col items-center min-w-[80px] p-2 rounded-xl hover:bg-gray-100 transition"
          >
            <p className="text-sm text-gray-500">{d.day}</p>
            <p className="text-xs text-gray-400">{d.date}</p>

            <Image src={d.icon} alt={`Meteo ${d.day}`} width={40} height={40} className="my-2 h-10 w-10" />

            <p className="font-bold">{d.max}°</p>
            <p className="text-xs text-gray-400">{d.min}°</p>

            <p className="text-[10px] text-gray-500 mt-1">
              💨 {d.wind} km/h
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}