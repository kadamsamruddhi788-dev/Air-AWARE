/**
 * Resilient AirAware Telemetry Service
 *
 * Fetches live hourly & 7-day air quality + weather data from Open-Meteo (free, CORS-friendly, no API key).
 * Implements 3-tier fallback:
 *   1. Live Open-Meteo Air Quality + Weather APIs (6s timeout for 4G resilience) -> updates localStorage cache.
 *   2. Fresh/last-known localStorage cached telemetry for that corridor ('cached').
 *   3. Realistic diurnal/corridor-calibrated local telemetry model ('offline') so the app NEVER shows NaN or blank UI.
 */

import { PRESET_LOCATIONS } from './locations.js';
import { calculateIndianAQI, safeNum } from './aqiEngine.js';

const CACHE_KEY_PREFIX = 'airaware_telemetry_v1_';

/**
 * Fetches JSON with an AbortController timeout so slow mobile connections fail fast into cache/fallback.
 */
async function fetchWithTimeout(url, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Generates a realistic 24-hour diurnal curve + 7-day trend when offline or API-limited.
 * Models Maval/Pune valley winter meteorology: morning inversion trap (6-9 AM),
 * afternoon boundary mixing (1-5 PM), and evening rush hour bump (7-10 PM).
 */
function buildSimulatedTelemetry(locationObj) {
  const base = locationObj.baseline || PRESET_LOCATIONS.varale.baseline;
  const now = new Date();
  const currentHour = now.getHours();

  // Diurnal multiplier by hour of day (0..23)
  const diurnalFactor = (h) => {
    if (h >= 6 && h <= 9) return 1.38; // Morning smog trap
    if (h >= 12 && h <= 16) return 0.72; // Afternoon wind dispersion
    if (h >= 19 && h <= 22) return 1.24; // Evening traffic + cool air
    if (h >= 0 && h <= 4) return 1.08;
    return 0.96;
  };

  const hourly24 = [];
  for (let offset = 0; offset < 24; offset++) {
    const h = (currentHour + offset) % 24;
    const f = diurnalFactor(h);
    const pm25 = Math.round(base.pm25 * f);
    const pm10 = Math.round(base.pm10 * (f * 0.95 + (h >= 9 && h <= 18 ? 0.12 : 0)));
    const no2 = Math.round(base.no2 * (h >= 8 && h <= 21 ? 1.15 : 0.8));
    const o3 = Math.round(h >= 11 && h <= 16 ? 58 : 26);
    const { aqi, primaryPollutant } = calculateIndianAQI({ pm25, pm10, no2, o3 });

    hourly24.push({
      hour: h,
      label: `${String(h).padStart(2, '0')}:00`,
      pm25,
      pm10,
      no2,
      o3,
      aqi,
      primaryPollutant,
      windSpeed: Number((base.windSpeed * (h >= 12 && h <= 17 ? 1.55 : 0.78)).toFixed(1)),
      humidity: Math.round(base.humidity + (h <= 8 ? 16 : h <= 16 ? -12 : 6)),
      temp: Math.round(base.temp + (h <= 7 ? -7 : h <= 16 ? 3 : -2)),
    });
  }

  // Build 7-day daily summary (past 4 days + today + next 2 days)
  const daily7 = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let d = -4; d <= 2; d++) {
    const dt = new Date(now);
    dt.setDate(now.getDate() + d);
    const wave = 1 + Math.sin((d + 2) * 0.9) * 0.14;
    const pm25 = Math.round(base.pm25 * wave);
    const pm10 = Math.round(base.pm10 * wave);
    const no2 = Math.round(base.no2 * wave);
    daily7.push({
      label: d === 0 ? 'Today' : `${dayNames[dt.getDay()]} ${dt.getDate()}`,
      pm25,
      pm10,
      no2,
      aqi: calculateIndianAQI({ pm25, pm10, no2 }).aqi,
    });
  }

  const cur = hourly24[0];
  const aqiInfo = calculateIndianAQI(cur);

  return {
    sourceMode: 'offline',
    timestamp: Date.now(),
    current: {
      pm25: cur.pm25,
      pm10: cur.pm10,
      no2: cur.no2,
      o3: cur.o3,
      windSpeed: cur.windSpeed,
      windDir: base.windDir,
      humidity: cur.humidity,
      temp: cur.temp,
      ...aqiInfo,
    },
    hourly24,
    daily7,
  };
}

/**
 * Parses Open-Meteo Air Quality & Weather responses into AirAware's unified telemetry structure.
 */
function normalizeOpenMeteoPayload(aqJson, wxJson) {
  const hAq = aqJson?.hourly || {};
  const times = Array.isArray(hAq.time) ? hAq.time : [];
  if (times.length < 24) throw new Error('Insufficient Open-Meteo hourly rows');

  // Find index closest to current hour
  const nowIsoHour = new Date().toISOString().slice(0, 13);
  let startIdx = times.findIndex((t) => t.startsWith(nowIsoHour));
  if (startIdx < 0) startIdx = Math.min(24, Math.floor(times.length / 2));

  const wxHourly = wxJson?.hourly || {};
  const hourly24 = [];

  for (let i = 0; i < 24; i++) {
    const idx = Math.min(times.length - 1, startIdx + i);
    const dt = new Date(times[idx]);
    const hour = Number.isNaN(dt.getHours()) ? (new Date().getHours() + i) % 24 : dt.getHours();

    const pm25 = Math.round(safeNum(hAq.pm2_5?.[idx], 42));
    const pm10 = Math.round(safeNum(hAq.pm10?.[idx], 95));
    const no2 = Math.round(safeNum(hAq.nitrogen_dioxide?.[idx], 28));
    const o3 = Math.round(safeNum(hAq.ozone?.[idx], 45));
    const so2 = Math.round(safeNum(hAq.sulphur_dioxide?.[idx], 10));

    const { aqi, primaryPollutant } = calculateIndianAQI({ pm25, pm10, no2, o3, so2 });
    hourly24.push({
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      pm25,
      pm10,
      no2,
      o3,
      aqi,
      primaryPollutant,
      windSpeed: Number(safeNum(wxHourly.wind_speed_10m?.[idx], 6.5).toFixed(1)),
      humidity: Math.round(safeNum(wxHourly.relative_humidity_2m?.[idx], 55)),
      temp: Math.round(safeNum(wxHourly.temperature_2m?.[idx], 24)),
    });
  }

  // Group all available days into daily averages for the 7-day trend chart
  const dailyBuckets = new Map();
  for (let i = 0; i < times.length; i++) {
    const dayKey = times[i].slice(0, 10);
    if (!dailyBuckets.has(dayKey)) dailyBuckets.set(dayKey, { pm25: [], pm10: [], no2: [] });
    const b = dailyBuckets.get(dayKey);
    if (Number.isFinite(Number(hAq.pm2_5?.[i]))) b.pm25.push(Number(hAq.pm2_5[i]));
    if (Number.isFinite(Number(hAq.pm10?.[i]))) b.pm10.push(Number(hAq.pm10[i]));
    if (Number.isFinite(Number(hAq.nitrogen_dioxide?.[i]))) b.no2.push(Number(hAq.nitrogen_dioxide[i]));
  }

  const avg = (arr, fb) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : fb);
  const todayStr = new Date().toISOString().slice(0, 10);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const daily7 = Array.from(dailyBuckets.entries())
    .slice(-7)
    .map(([dayKey, vals]) => {
      const dt = new Date(`${dayKey}T12:00:00`);
      const pm25 = avg(vals.pm25, 45);
      const pm10 = avg(vals.pm10, 95);
      const no2 = avg(vals.no2, 30);
      return {
        label: dayKey === todayStr ? 'Today' : `${dayNames[dt.getDay()]} ${dt.getDate()}`,
        pm25,
        pm10,
        no2,
        aqi: calculateIndianAQI({ pm25, pm10, no2 }).aqi,
      };
    });

  // Current conditions prefer Open-Meteo `current` block when available
  const cAq = aqJson?.current || {};
  const cWx = wxJson?.current || {};
  const curPm25 = Math.round(safeNum(cAq.pm2_5, hourly24[0].pm25));
  const curPm10 = Math.round(safeNum(cAq.pm10, hourly24[0].pm10));
  const curNo2 = Math.round(safeNum(cAq.nitrogen_dioxide, hourly24[0].no2));
  const curO3 = Math.round(safeNum(cAq.ozone, hourly24[0].o3));
  const curSo2 = Math.round(safeNum(cAq.sulphur_dioxide, 10));
  const aqiInfo = calculateIndianAQI({ pm25: curPm25, pm10: curPm10, no2: curNo2, o3: curO3, so2: curSo2 });

  return {
    sourceMode: 'live',
    timestamp: Date.now(),
    current: {
      pm25: curPm25,
      pm10: curPm10,
      no2: curNo2,
      o3: curO3,
      windSpeed: Number(safeNum(cWx.wind_speed_10m, hourly24[0].windSpeed).toFixed(1)),
      windDir: Math.round(safeNum(cWx.wind_direction_10m, 285)),
      humidity: Math.round(safeNum(cWx.relative_humidity_2m, hourly24[0].humidity)),
      temp: Math.round(safeNum(cWx.temperature_2m, hourly24[0].temp)),
      ...aqiInfo,
    },
    hourly24,
    daily7,
  };
}

/**
 * Loads air quality & weather telemetry for a preset location or custom GPS coordinates.
 * Automatically updates localStorage cache on success and falls back gracefully on error/offline.
 */
export async function fetchResilientTelemetry(locationObj) {
  const lat = safeNum(locationObj.lat, 18.7606);
  const lon = safeNum(locationObj.lon, 73.7042);
  const cacheKey = `${CACHE_KEY_PREFIX}${locationObj.id}`;

  const aqUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=pm10,pm2_5,nitrogen_dioxide,ozone,sulphur_dioxide` +
    `&hourly=pm10,pm2_5,nitrogen_dioxide,ozone,sulphur_dioxide` +
    `&past_days=4&forecast_days=3&timezone=auto`;

  const wxUrl =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m` +
    `&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m` +
    `&past_days=4&forecast_days=3&timezone=auto`;

  try {
    const [aqJson, wxJson] = await Promise.all([
      fetchWithTimeout(aqUrl, 6000),
      fetchWithTimeout(wxUrl, 6000).catch(() => null), // Weather is helpful; AQ alone still works
    ]);

    const normalized = normalizeOpenMeteoPayload(aqJson, wxJson);
    try {
      localStorage.setItem(cacheKey, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota errors cleanly
    }
    return normalized;
  } catch (err) {
    // Tier 2 fallback: Check localStorage for last live telemetry
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.current && Array.isArray(parsed.hourly24)) {
          return { ...parsed, sourceMode: 'cached' };
        }
      }
    } catch {
      // Ignore malformed cache
    }

    // Tier 3 fallback: Local corridor calibrated model
    return buildSimulatedTelemetry(locationObj);
  }
}
