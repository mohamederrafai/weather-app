import { NextResponse } from "next/server";
import { fetchWeatherByCity, type Units } from "@/lib/weather";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim() ?? "";
  const rawUnits = searchParams.get("units");
  const units: Units = rawUnits === "imperial" ? "imperial" : "metric";

  if (!city) {
    return NextResponse.json({ error: "city is required" }, { status: 400 });
  }

  try {
    const data = await fetchWeatherByCity(city, units);
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
