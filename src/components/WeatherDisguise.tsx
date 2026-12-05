import React, { useRef, useState } from 'react';
import {
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  Eye,
  MapPin,
  Settings,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';

interface WeatherDisguiseProps {
  onTriggerPinModal: () => void;
}

interface DistrictWeather {
  label: string;
  tempC: number;
  feelsLikeC: number;
  condition: string;
  humidity: number;
  windKmh: number;
  uvIndex: string;
  visibilityKm: number;
  highC: number;
  lowC: number;
}

const DISTRICT_WEATHER: Record<string, DistrictWeather> = {
  central: {
    label: 'Central / Piazza',
    tempC: 21,
    feelsLikeC: 20,
    condition: 'Partly Cloudy',
    humidity: 52,
    windKmh: 14,
    uvIndex: '6 (High)',
    visibilityKm: 12,
    highC: 23,
    lowC: 11,
  },
  bole: {
    label: 'Bole Sub-City',
    tempC: 22,
    feelsLikeC: 21,
    condition: 'Mostly Sunny',
    humidity: 48,
    windKmh: 16,
    uvIndex: '7 (High)',
    visibilityKm: 14,
    highC: 24,
    lowC: 12,
  },
  yeka: {
    label: 'Yeka / Entoto Ridge',
    tempC: 18,
    feelsLikeC: 17,
    condition: 'Cool Breeze',
    humidity: 59,
    windKmh: 19,
    uvIndex: '5 (Moderate)',
    visibilityKm: 10,
    highC: 20,
    lowC: 9,
  },
};

const HOURLY_FORECAST = [
  { time: 'Now', icon: 'partly', tempC: 21 },
  { time: '09:00', icon: 'sun', tempC: 20 },
  { time: '12:00', icon: 'sun', tempC: 23 },
  { time: '15:00', icon: 'partly', tempC: 22 },
  { time: '18:00', icon: 'cloud', tempC: 18 },
  { time: '21:00', icon: 'cloud', tempC: 14 },
  { time: '00:00', icon: 'rain', tempC: 12 },
];

const FIVE_DAY_FORECAST = [
  { day: 'Today', desc: 'Partly Cloudy', icon: 'partly', lowC: 11, highC: 23, rainPct: 15 },
  { day: 'Sun', desc: 'Sunny & Mild', icon: 'sun', lowC: 10, highC: 24, rainPct: 5 },
  { day: 'Mon', desc: 'Light Afternoon Shower', icon: 'rain', lowC: 12, highC: 21, rainPct: 45 },
  { day: 'Tue', desc: 'Scattered Clouds', icon: 'cloud', lowC: 11, highC: 22, rainPct: 20 },
  { day: 'Wed', desc: 'Clear Sky', icon: 'sun', lowC: 10, highC: 24, rainPct: 10 },
];

function ForecastIcon({ type, className }: { type: string; className?: string }) {
  switch (type) {
    case 'sun':
      return <Sun className={className} />;
    case 'rain':
      return <CloudRain className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    default:
      return <CloudSun className={className} />;
  }
}

export const WeatherDisguise: React.FC<WeatherDisguiseProps> = ({ onTriggerPinModal }) => {
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [district, setDistrict] = useState<string>('central');
  const tapTimestampsRef = useRef<number[]>([]);

  const weather = DISTRICT_WEATHER[district] ?? DISTRICT_WEATHER.central;

  const formatTemp = (c: number) =>
    unit === 'C' ? `${c}°` : `${Math.round((c * 9) / 5 + 32)}°`;

  // Secret Entry: tapping "Addis Ababa" header 3 times within 2.5 seconds
  const handleCityHeaderTap = () => {
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (recent.length >= 3) {
      tapTimestampsRef.current = [];
      onTriggerPinModal();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-400 via-sky-500 to-blue-700 text-white">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Navigation Bar */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-sky-100" />
            <button
              type="button"
              onClick={handleCityHeaderTap}
              aria-label="Addis Ababa location header"
              className="select-none rounded-lg px-2 py-1 text-left transition hover:bg-white/10 active:scale-95"
            >
              <span className="text-xl font-bold tracking-tight sm:text-2xl">
                Addis Ababa
              </span>
              <span className="ml-2 hidden text-xs font-medium text-sky-100/90 sm:inline">
                Ethiopia • 2,355m
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select Addis Ababa sub-city"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-white/50 sm:text-sm"
            >
              <option value="central" className="text-slate-900">
                Central / Piazza
              </option>
              <option value="bole" className="text-slate-900">
                Bole Sub-City
              </option>
              <option value="yeka" className="text-slate-900">
                Yeka / Entoto
              </option>
            </select>

            <button
              type="button"
              onClick={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
              className="rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition hover:bg-white/25 sm:text-sm"
            >
              °{unit}
            </button>

            <button
              type="button"
              onClick={onTriggerPinModal}
              title="Preferences"
              aria-label="Weather Preferences"
              className="rounded-xl border border-white/25 bg-white/15 p-2 backdrop-blur-md transition hover:bg-white/25"
            >
              <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </header>

        {/* Hero Current Weather */}
        <section className="mt-8 flex flex-col items-center justify-between gap-6 rounded-3xl border border-white/20 bg-white/15 p-6 shadow-xl backdrop-blur-md sm:flex-row sm:p-8">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 shadow-inner sm:h-24 sm:w-24">
              <CloudSun className="h-12 w-12 text-amber-200 sm:h-14 sm:w-14" />
            </div>
            <div>
              <p className="text-sm font-medium text-sky-100">{weather.label}</p>
              <div className="text-6xl font-extralight tracking-tight sm:text-7xl">
                {formatTemp(weather.tempC)}
              </div>
              <p className="mt-1 text-base font-medium text-sky-50">{weather.condition}</p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-3 sm:w-auto sm:min-w-[260px]">
            <div className="rounded-2xl bg-white/15 p-3">
              <p className="text-xs text-sky-100">High / Low</p>
              <p className="mt-0.5 text-base font-semibold">
                {formatTemp(weather.highC)} / {formatTemp(weather.lowC)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 p-3">
              <p className="text-xs text-sky-100">Feels Like</p>
              <p className="mt-0.5 text-base font-semibold">
                {formatTemp(weather.feelsLikeC)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 p-3">
              <p className="text-xs text-sky-100">Humidity</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-base font-semibold">
                <Droplets className="h-4 w-4 text-sky-200" />
                {weather.humidity}%
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 p-3">
              <p className="text-xs text-sky-100">Wind</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-base font-semibold">
                <Wind className="h-4 w-4 text-sky-200" />
                {weather.windKmh} km/h
              </p>
            </div>
          </div>
        </section>

        {/* Hourly Forecast */}
        <section className="mt-6 rounded-3xl border border-white/20 bg-white/15 p-5 backdrop-blur-md">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-sky-100">
            Hourly Forecast
          </h2>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {HOURLY_FORECAST.map((slot) => (
              <div
                key={slot.time}
                className="flex flex-col items-center rounded-2xl bg-white/10 px-2 py-3 text-center"
              >
                <span className="text-xs font-medium text-sky-100">{slot.time}</span>
                <ForecastIcon
                  type={slot.icon}
                  className="my-2 h-6 w-6 text-amber-200"
                />
                <span className="text-sm font-semibold">{formatTemp(slot.tempC)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 5-Day Forecast & Atmospheric Metrics */}
        <div className="mt-6 grid gap-6 md:grid-cols-5">
          <section className="rounded-3xl border border-white/20 bg-white/15 p-5 backdrop-blur-md md:col-span-3">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-sky-100">
              5-Day Forecast
            </h2>
            <div className="divide-y divide-white/15">
              {FIVE_DAY_FORECAST.map((item) => (
                <div
                  key={item.day}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex w-28 items-center gap-3">
                    <span className="font-semibold">{item.day}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-sky-100">
                    <ForecastIcon type={item.icon} className="h-5 w-5 text-amber-200" />
                    <span className="hidden sm:inline">{item.desc}</span>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">
                      {item.rainPct}%
                    </span>
                  </div>
                  <div className="text-right text-sm font-semibold">
                    <span className="text-sky-100">{formatTemp(item.lowC)}</span>
                    <span className="mx-1.5 text-white/40">/</span>
                    <span>{formatTemp(item.highC)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col justify-between gap-4 rounded-3xl border border-white/20 bg-white/15 p-5 backdrop-blur-md md:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-100">
              Local Conditions
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-white/10 p-3">
                <span className="flex items-center gap-2 text-sm text-sky-100">
                  <Sun className="h-4 w-4 text-amber-200" /> UV Index
                </span>
                <span className="font-semibold">{weather.uvIndex}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/10 p-3">
                <span className="flex items-center gap-2 text-sm text-sky-100">
                  <Eye className="h-4 w-4 text-sky-200" /> Visibility
                </span>
                <span className="font-semibold">{weather.visibilityKm} km</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/10 p-3">
                <span className="flex items-center gap-2 text-sm text-sky-100">
                  <Sunrise className="h-4 w-4 text-amber-200" /> Sunrise
                </span>
                <span className="font-semibold">06:24 AM</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/10 p-3">
                <span className="flex items-center gap-2 text-sm text-sky-100">
                  <Sunset className="h-4 w-4 text-orange-200" /> Sunset
                </span>
                <span className="font-semibold">06:08 PM</span>
              </div>
            </div>
            <p className="text-[11px] text-sky-100/80">
              Local Ethiopian Meteorology Cache • Offline Ready
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
