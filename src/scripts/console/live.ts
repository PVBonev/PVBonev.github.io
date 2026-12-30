import type { OutputLine } from './types';

interface CityCoords {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

/** Built-in fast lookup for common capitals (zero extra geocoding round-trip) */
const CAPITALS: Record<string, CityCoords> = {
  sofia: { name: 'Sofia', country: 'Bulgaria', lat: 42.6977, lon: 23.3219 },
  london: { name: 'London', country: 'UK', lat: 51.5072, lon: -0.1276 },
  berlin: { name: 'Berlin', country: 'Germany', lat: 52.52, lon: 13.405 },
  paris: { name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522 },
  tokyo: { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503 },
  madrid: { name: 'Madrid', country: 'Spain', lat: 40.4168, lon: -3.7038 },
  rome: { name: 'Rome', country: 'Italy', lat: 41.9028, lon: 12.4964 },
  vienna: { name: 'Vienna', country: 'Austria', lat: 48.2082, lon: 16.3738 },
  athens: { name: 'Athens', country: 'Greece', lat: 37.9838, lon: 23.7275 },
  prague: { name: 'Prague', country: 'Czechia', lat: 50.0755, lon: 14.4378 },
  amsterdam: { name: 'Amsterdam', country: 'Netherlands', lat: 52.3676, lon: 4.9041 },
  stockholm: { name: 'Stockholm', country: 'Sweden', lat: 59.3293, lon: 18.0686 },
  washington: { name: 'Washington, D.C.', country: 'USA', lat: 38.9072, lon: -77.0369 },
  ottawa: { name: 'Ottawa', country: 'Canada', lat: 45.4215, lon: -75.6972 },
};

/** Maps WMO weather code to a human-readable label and tiny ASCII glyph */
function describeWeather(code: number): { label: string; icon: [string, string, string] } {
  if (code === 0) {
    return { label: 'Clear sky', icon: ['  \\ | /  ', '  -(*)-  ', '  / | \\  '] };
  }
  if (code <= 3) {
    return { label: 'Partly cloudy', icon: ['   .--.  ', ' .-(  ). ', '(__.___) '] };
  }
  if (code === 45 || code === 48) {
    return { label: 'Foggy', icon: [' _ - _ - ', '  - _ -  ', ' _ - _ - '] };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Rain', icon: ['  .---.  ', ' (_____) ', '  \' \' \'  '] };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Snow', icon: ['  .---.  ', ' (_____) ', '  * * *  '] };
  }
  if (code >= 95) {
    return { label: 'Thunderstorm', icon: ['  .---.  ', ' (_____) ', '   /\\/   '] };
  }
  return { label: 'Overcast', icon: ['   .--.  ', ' .-(  ). ', '(__.___) '] };
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 6000): Promise<T> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(id);
  }
}

/**
 * Fetches live current weather via Open-Meteo (100% free, zero API key, CORS-enabled).
 * Defaults to Sofia; also accepts any world capital or city name.
 */
export async function fetchWeather(rawCity: string): Promise<(string | OutputLine)[]> {
  const query = rawCity.trim() || 'sofia';
  const normalized = query.toLowerCase();

  try {
    let target: CityCoords | undefined = CAPITALS[normalized];

    if (!target) {
      interface GeoResponse {
        results?: Array<{ name: string; country?: string; latitude: number; longitude: number }>;
      }
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
      const geo = await fetchJsonWithTimeout<GeoResponse>(geoUrl);
      const first = geo.results?.[0];
      if (!first) {
        return [
          `Could not find city "${query}".`,
          { text: 'Try: weather sofia, weather london, weather tokyo', variant: 'muted' },
        ];
      }
      target = {
        name: first.name,
        country: first.country ?? '',
        lat: first.latitude,
        lon: first.longitude,
      };
    }

    interface ForecastResponse {
      current?: {
        temperature_2m: number;
        apparent_temperature: number;
        wind_speed_10m: number;
        weather_code: number;
      };
    }

    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${target.lat}&longitude=${target.lon}` +
      '&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto';
    const data = await fetchJsonWithTimeout<ForecastResponse>(forecastUrl);
    const cur = data.current;
    if (!cur) throw new Error('Missing current weather payload');

    const { label, icon } = describeWeather(cur.weather_code);
    const locationTitle = target.country ? `${target.name}, ${target.country}` : target.name;

    return [
      { text: `${icon[0]}  ${locationTitle}`, variant: 'bright' },
      `${icon[1]}  ${Math.round(cur.temperature_2m)}°C (feels ${Math.round(cur.apparent_temperature)}°C) · ${label}`,
      `${icon[2]}  Wind: ${Math.round(cur.wind_speed_10m)} km/h`,
      { text: 'Source: Open-Meteo · try "weather tokyo" or any city', variant: 'muted' },
    ];
  } catch {
    return [
      'Unable to reach Open-Meteo right now (offline or blocked).',
      { text: 'Try again in a moment.', variant: 'muted' },
    ];
  }
}

interface HnItem {
  id: number;
  title?: string;
  url?: string;
  score?: number;
}

/**
 * Fetches top 5 live tech headlines from Hacker News official Firebase API
 * (100% free, zero API key, CORS-enabled).
 */
export async function fetchTechNews(): Promise<(string | OutputLine)[]> {
  try {
    const ids = await fetchJsonWithTimeout<number[]>(
      'https://hacker-news.firebaseio.com/v0/topstories.json',
    );
    const topFive = ids.slice(0, 5);
    const stories = await Promise.all(
      topFive.map((id) =>
        fetchJsonWithTimeout<HnItem>(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
        ),
      ),
    );

    const lines: (string | OutputLine)[] = [
      { text: 'Top 5 Tech Headlines (Hacker News):', variant: 'bright' },
    ];

    stories.forEach((story, index) => {
      if (!story?.title) return;
      const href = story.url ?? `https://news.ycombinator.com/item?id=${story.id}`;
      const pts = story.score !== undefined ? ` (${story.score} pts)` : '';
      lines.push({
        text: `  ${index + 1}. ${story.title}${pts}`,
        href,
      });
    });

    lines.push({
      text: 'Click any headline to open · Source: Hacker News API',
      variant: 'muted',
    });

    return lines;
  } catch {
    return [
      'Unable to load Hacker News headlines right now (offline or blocked).',
      { text: 'Try again in a moment.', variant: 'muted' },
    ];
  }
}
