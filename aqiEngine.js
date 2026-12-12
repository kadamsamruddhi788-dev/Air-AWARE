/**
 * AirAware Civic Health & Exposure Calculation Engine
 *
 * Implements:
 * 1. Strict safe-number sanitization (never emits NaN/Infinity to the UI).
 * 2. CPCB Indian National Air Quality Index (NAQI) linear sub-index breakpoints.
 * 3. Berkeley Earth cigarette-equivalence scaling for 6-hour outdoor exposure.
 * 4. Persona-weighted 24-hour "Safe Hours" finder (flagging 6-9 AM smog traps).
 * 5. Hyper-local Breath Route cumulative PM2.5 inhalation model.
 * 6. Zero-cost Home Ventilation & Plain-Language Weather Explainer.
 */

import { ROUTE_NODES, ROUTE_PAIR_PROFILES } from './locations.js';

/**
 * Prevents NaN, undefined, or null from leaking into UI calculations.
 */
export function safeNum(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * CPCB Indian National AQI (NAQI) breakpoints: [C_low, C_high, I_low, I_high]
 * Units: ug/m3 for PM2.5, PM10, NO2, SO2, O3; mg/m3 for CO (Open-Meteo returns CO in ug/m3, so divide by 1000).
 */
const NAQI_BREAKPOINTS = {
  pm25: [
    [0, 30, 0, 50],
    [30.01, 60, 51, 100],
    [60.01, 90, 101, 200],
    [90.01, 120, 201, 300],
    [120.01, 250, 301, 400],
    [250.01, 500, 401, 500],
  ],
  pm10: [
    [0, 50, 0, 50],
    [50.01, 100, 51, 100],
    [100.01, 250, 101, 200],
    [250.01, 350, 201, 300],
    [350.01, 430, 301, 400],
    [430.01, 600, 401, 500],
  ],
  no2: [
    [0, 40, 0, 50],
    [40.01, 80, 51, 100],
    [80.01, 180, 101, 200],
    [180.01, 280, 201, 300],
    [280.01, 400, 301, 400],
    [400.01, 600, 401, 500],
  ],
  o3: [
    [0, 50, 0, 50],
    [50.01, 100, 51, 100],
    [100.01, 168, 101, 200],
    [168.01, 208, 201, 300],
    [208.01, 748, 301, 400],
    [748.01, 1000, 401, 500],
  ],
  so2: [
    [0, 40, 0, 50],
    [40.01, 80, 51, 100],
    [80.01, 380, 101, 200],
    [380.01, 800, 201, 300],
    [800.01, 1600, 301, 400],
    [1600.01, 2000, 401, 500],
  ],
};

function linearSubIndex(conc, table) {
  const c = Math.max(0, safeNum(conc, 0));
  for (const [cLow, cHigh, iLow, iHigh] of table) {
    if (c <= cHigh) {
      return ((iHigh - iLow) / Math.max(0.01, cHigh - cLow)) * (c - cLow) + iLow;
    }
  }
  return 500;
}

/**
 * Computes overall AQI and identifies the dominant culprit pollutant.
 */
export function calculateIndianAQI({ pm25 = 0, pm10 = 0, no2 = 0, o3 = 0, so2 = 0 }) {
  const sub = {
    pm25: Math.round(linearSubIndex(pm25, NAQI_BREAKPOINTS.pm25)),
    pm10: Math.round(linearSubIndex(pm10, NAQI_BREAKPOINTS.pm10)),
    no2: Math.round(linearSubIndex(no2, NAQI_BREAKPOINTS.no2)),
    o3: Math.round(linearSubIndex(o3, NAQI_BREAKPOINTS.o3)),
    so2: Math.round(linearSubIndex(so2, NAQI_BREAKPOINTS.so2)),
  };

  let maxKey = 'pm25';
  let maxVal = -1;
  for (const [key, val] of Object.entries(sub)) {
    if (val > maxVal) {
      maxVal = val;
      maxKey = key;
    }
  }

  const aqi = Math.max(12, Math.min(500, safeNum(maxVal, 65)));
  return {
    aqi,
    primaryPollutant: maxKey,
    subIndices: sub,
    band: getAQIBand(aqi),
  };
}

/**
 * Maps numeric AQI to semantic civic-health bands & color tokens.
 */
export function getAQIBand(aqiValue) {
  const aqi = safeNum(aqiValue, 50);
  if (aqi <= 50) {
    return { key: 'good', color: '#059669', bg: '#ecfdf5', border: '#a7f3d0', text: '#065f46' };
  }
  if (aqi <= 100) {
    return { key: 'moderate', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' };
  }
  if (aqi <= 200) {
    return { key: 'poor', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa', text: '#9a3412' };
  }
  if (aqi <= 300) {
    return { key: 'unhealthy', color: '#dc2626', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' };
  }
  return { key: 'severe', color: '#991b1b', bg: '#fef2f2', border: '#fca5a5', text: '#7f1d1d' };
}

/**
 * Berkeley Earth Cigarette Equivalence Formula:
 * 22 ug/m3 of PM2.5 breathed for 24 hours ≈ 1 cigarette.
 * For an outdoor exposure window (default 6 hours), scale linearly: (pm25 / 22) * (hours / 24).
 */
export function calculateCigaretteEquivalence(pm25, hours = 6) {
  const safePm = Math.max(0, safeNum(pm25, 25));
  const raw = (safePm / 22) * (hours / 24);
  return {
    cigarettes: Number(raw.toFixed(1)),
    meterPct: Math.min(100, Math.round((raw / 5) * 100)), // 5 cigs in 6h = 100% bar fill
  };
}

/**
 * Converts wind bearing (degrees) to readable 8-point compass direction.
 */
export function formatWindDirection(deg, lang = 'en') {
  const d = ((safeNum(deg, 270) % 360) + 360) % 360;
  const dirsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const dirsMr = ['उत्तर', 'ईशान्य', 'पूर्व', 'आग्नेय', 'दक्षिण', 'नैऋत्य', 'पश्चिम', 'वायव्य'];
  const idx = Math.round(d / 45) % 8;
  return lang === 'mr' ? dirsMr[idx] : dirsEn[idx];
}

/**
 * Persona-specific safe-hour evaluator across the 24-hour forecast.
 * Applies inhalation multiplier & sensitivity threshold per resident group.
 */
export const PERSONA_CONFIG = {
  seniors: { multiplier: 1.25, safeCutoff: 110 },
  riders: { multiplier: 1.55, safeCutoff: 120 }, // Higher minute ventilation + roadside dust
  children: { multiplier: 1.35, safeCutoff: 105 },
  workers: { multiplier: 1.4, safeCutoff: 135 },
};

export function formatHourLabel(hourNum, lang = 'en') {
  const h = ((Math.round(hourNum) % 24) + 24) % 24;
  if (lang === 'mr') {
    if (h === 0) return 'मध्यरात्र १२';
    if (h === 12) return 'दुपारी १२';
    if (h < 6) return `पहाटे ${h}`;
    if (h < 12) return `सकाळी ${h}`;
    if (h < 16) return `दुपारी ${h - 12}`;
    if (h < 20) return `संध्या. ${h - 12}`;
    return `रात्री ${h - 12}`;
  }
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${suffix}`;
}

export function computeSafeHours(hourly24, persona = 'seniors', lang = 'en') {
  const cfg = PERSONA_CONFIG[persona] || PERSONA_CONFIG.seniors;
  const hours = hourly24.slice(0, 24).map((item, idx) => {
    const h = safeNum(item.hour, idx);
    // Riders face extra roadside exhaust during morning/evening peak traffic (8-11 AM, 5-9 PM)
    const rushBonus = persona === 'riders' && ((h >= 8 && h <= 11) || (h >= 17 && h <= 21)) ? 1.18 : 1.0;
    const effectiveAqi = Math.round(safeNum(item.aqi, 80) * cfg.multiplier * rushBonus);
    const isSmogTrap = h >= 6 && h <= 9 && safeNum(item.aqi, 80) >= 85;
    return {
      ...item,
      hour: h,
      effectiveAqi,
      isSmogTrap,
      isClean: effectiveAqi <= cfg.safeCutoff && !isSmogTrap,
    };
  });

  // Find cleanest contiguous daytime window (between 7 AM and 8 PM), sorted chronologically by clock hour
  const daytime = hours.filter((x) => x.hour >= 7 && x.hour <= 20).sort((a, b) => a.hour - b.hour);
  let bestStart = 14;
  let bestEnd = 16;
  let bestScore = Infinity;

  for (let i = 0; i <= daytime.length - 3; i++) {
    if (daytime[i + 2].hour - daytime[i].hour !== 2) continue;
    const avg = (daytime[i].effectiveAqi + daytime[i + 1].effectiveAqi + daytime[i + 2].effectiveAqi) / 3;
    if (avg < bestScore) {
      bestScore = avg;
      bestStart = daytime[i].hour;
      bestEnd = daytime[i + 2].hour;
    }
  }

  // Find worst active hour (prefer 5 AM–10 PM for practical daily guidance)
  const activeHours = hours.filter((x) => x.hour >= 5 && x.hour <= 22);
  const pool = activeHours.length ? activeHours : hours;
  const worstHour = pool.reduce((acc, cur) => (cur.effectiveAqi > acc.effectiveAqi ? cur : acc), pool[0]);

  const safeWindowText = `${formatHourLabel(bestStart, lang)} – ${formatHourLabel((bestEnd + 1) % 24, lang)}`;
  const avoidStart = (worstHour.hour + 23) % 24;
  const avoidEnd = (worstHour.hour + 2) % 24;
  const avoidWindowText = `${formatHourLabel(avoidStart, lang)} – ${formatHourLabel(avoidEnd, lang)}`;

  return {
    hours,
    safeWindowText,
    avoidWindowText,
    bestStart,
    bestEnd,
    worstHour,
  };
}

/**
 * Hyper-Local Breath Route & Commute Exposure Comparison
 * Formula:
 *   Inhaled_PM25 (ug) = Effective_PM25 (ug/m3) * RouteFactor * MinuteVentilation (m3/hr) * Duration (hr)
 *   - Two-wheeler / Scooter: 1.05 m3/hr (open exposure + moderate heart rate + direct tailpipe plume)
 *   - Walking / Jogging: 1.65 m3/hr (deeper breathing volume)
 *   - Car / Closed Bus: 0.45 m3/hr (cabin/window attenuation factor ~55% filtered)
 */
const MODE_PARAMS = {
  scooter: { speedKmh: 28, ventilationM3PerHr: 1.05, cabinFactor: 1.15 },
  walk: { speedKmh: 5, ventilationM3PerHr: 1.65, cabinFactor: 1.0 },
  car: { speedKmh: 26, ventilationM3PerHr: 0.65, cabinFactor: 0.48 },
};

export function computeRouteComparison({ startId, endId, mode = 'scooter', departure = 'now', hourly24 = [] }) {
  const startNode = ROUTE_NODES.find((n) => n.id === startId) || ROUTE_NODES[0];
  const endNode = ROUTE_NODES.find((n) => n.id === endId) || ROUTE_NODES[3];
  const sameNode = startNode.id === endNode.id;

  const forwardKey = `${startNode.id}->${endNode.id}`;
  const reverseKey = `${endNode.id}->${startNode.id}`;
  const pairProfile = ROUTE_PAIR_PROFILES[forwardKey] || ROUTE_PAIR_PROFILES[reverseKey];

  const baseIdx = 0; // Index 0 = current hour in hourly24
  const targetIdx = departure === 'delay2h' ? Math.min(2, Math.max(0, hourly24.length - 1)) : baseIdx;
  const nowPm25 = safeNum(hourly24[baseIdx]?.pm25, 55);
  const depPm25 = safeNum(hourly24[targetIdx]?.pm25, nowPm25);

  const avgNodeDust = (startNode.dustFactor + endNode.dustFactor) / 2;
  const kmA = pairProfile ? pairProfile.kmA : sameNode ? 3.5 : Number((8 + avgNodeDust * 5.2).toFixed(1));
  const kmB = pairProfile ? pairProfile.kmB : Number((kmA * 1.11).toFixed(1));

  // Route A = Highway/MIDC freight stretch; Route B = Calmer green/bypass stretch (~45% lower corridor dust)
  const factorA = pairProfile ? pairProfile.factorA : Number((1.18 * avgNodeDust).toFixed(2));
  const factorB = pairProfile ? pairProfile.factorB : Number((0.68 * avgNodeDust).toFixed(2));

  const m = MODE_PARAMS[mode] || MODE_PARAMS.scooter;
  const durHoursA = kmA / m.speedKmh;
  const durHoursB = kmB / (m.speedKmh * 0.94); // Bypass slightly slower

  const doseA = depPm25 * factorA * m.cabinFactor * m.ventilationM3PerHr * durHoursA;
  const doseB = depPm25 * factorB * m.cabinFactor * m.ventilationM3PerHr * durHoursB;

  const pctSaved = doseA > 0 ? Math.max(12, Math.min(62, Math.round(((doseA - doseB) / doseA) * 100))) : 35;

  // Calculate effect of delaying 2 hours vs leaving now
  const nowDoseA = nowPm25 * factorA * m.cabinFactor * m.ventilationM3PerHr * durHoursA;
  const delayDeltaPct = nowDoseA > 0 ? Math.round(((doseA - nowDoseA) / nowDoseA) * 100) : 0;

  // Mask recommendation based on exposure concentration on Route A
  const effectiveConcA = depPm25 * factorA * m.cabinFactor;
  let maskLevel = 'none';
  if (effectiveConcA >= 58 || (mode === 'scooter' && effectiveConcA >= 42)) {
    maskLevel = 'n95';
  } else if (effectiveConcA >= 28) {
    maskLevel = 'cloth';
  }

  return {
    sameNode,
    pairProfile,
    kmA,
    kmB,
    minsA: Math.max(8, Math.round(durHoursA * 60)),
    minsB: Math.max(10, Math.round(durHoursB * 60)),
    doseA: Math.round(doseA),
    doseB: Math.round(doseB),
    pctSaved,
    delayDeltaPct,
    maskLevel,
  };
}

/**
 * Zero-Cost Home Ventilation & Window Advisor
 */
export function computeVentilationAdvice({ aqi, pm10, windSpeed, hour }) {
  const dustHigh = safeNum(pm10, 90) >= 115;
  const aqiHigh = safeNum(aqi, 90) >= 145;
  const morningTrap = hour >= 6 && hour <= 9 && safeNum(aqi, 90) >= 95;
  const breezyClean = safeNum(aqi, 90) <= 105 && safeNum(windSpeed, 6) >= 6.5 && !dustHigh;

  let statusKey = 'back';
  if (aqiHigh || morningTrap || (dustHigh && safeNum(windSpeed, 6) >= 12)) {
    statusKey = 'close';
  } else if (breezyClean) {
    statusKey = 'open';
  }

  const tips = {
    en: [
      dustHigh
        ? 'Wet-mop floors with water instead of dry sweeping so settled PM10 road dust does not re-enter the air.'
        : 'Keep entryway doormats damp or shake shoes outside to stop highway grit from coming indoors.',
      statusKey === 'close'
        ? 'Hang a lightly dampened cotton cloth or chaddar over road-facing window grills during peak truck hours.'
        : 'Run your kitchen exhaust fan or open a rear door while cooking on gas to clear indoor fine particles.',
      'Place hardy, low-water indoor plants (Snake Plant / Areca Palm / Money Plant) near sunlit balconies.',
    ],
    mr: [
      dustHigh
        ? 'कोरड्या झाडूऐवजी ओल्या फडक्याने फरशी पुसा (ओला पोछा), जेणेकरून खाली बसलेली PM10 धूळ पुन्हा हवेत उडणार नाही.'
        : 'बाहेरची धूळ घरात येऊ नये म्हणून चप्पल-बूट घराबाहेरच ठेवा आणि पायपुसणे ओलसर ठेवा.',
      statusKey === 'close'
        ? 'रस्त्याकडील खिडकीच्या जाळीवर हलका ओलसर सुती पडदा/चादर लावल्यास मोठी धूळ घरात येत नाही.'
        : 'स्वयंपाक करताना एक्झॉस्ट फॅन चालू ठेवा किंवा मागचा दरवाजा उघडा ठेवा जेणेकरून धूर बाहेर जाईल.',
      'घरातील खिडकीजवळ कमी पाण्यात वाढणारी झाडे (स्नेक प्लांट, मनी प्लांट, अरेका पाम) ठेवा.',
    ],
  };

  return { statusKey, tips };
}

/**
 * Plain-Language "Why Is the Air Like This?" Source Attribution
 */
export function explainAirConditions({ pm25, pm10, no2, windSpeed, windDir, humidity, temp, hour }, lang = 'en') {
  const ws = safeNum(windSpeed, 6);
  const p25 = safeNum(pm25, 50);
  const p10 = safeNum(pm10, 110);
  const n2 = safeNum(no2, 35);
  const hum = safeNum(humidity, 55);
  const tmp = safeNum(temp, 24);
  const dirLabel = formatWindDirection(windDir, lang);

  const lowWind = ws < 7.5;
  const dustyRatio = p10 / Math.max(1, p25) >= 2.0;
  const coolTrapping = (hour <= 9 || hour >= 20) && tmp <= 23;
  const dieselSpike = n2 >= 42;

  if (lang === 'mr') {
    const parts = [];
    if (lowWind) {
      parts.push(`सध्या वाऱ्याचा वेग खूप कमी (${ws.toFixed(1)} किमी/तास, ${dirLabel} कडून) आहे`);
    } else {
      parts.push(`${dirLabel} दिशेकडून ${ws.toFixed(1)} किमी/तास वेगाने वारा वाहत आहे`);
    }
    if (coolTrapping) {
      parts.push(`आणि थंड हवेमुळे जमिनीजवळ धूर व धुळीचा थर अडकून राहिला आहे`);
    } else if (hum >= 68) {
      parts.push(`तसेच जास्त आर्द्रतेमुळे (${Math.round(hum)}%) हवेतील कण जड होऊन तरंगत आहेत`);
    }
    const sources = [];
    if (dustyRatio) sources.push('रस्त्यावरील व बांधकामाची खडी-धूळ');
    if (dieselSpike) sources.push('हायवेवरील डिझेल ट्रक-वाहनांचा धूर');
    if (!dustyRatio && !dieselSpike) sources.push('स्थानिक वाहतूक आणि कचरा/लाकूड जाळण्याचा धूर');

    return {
      driverLabel: sources.join(' + '),
      headline: `${parts.join(' ')}. त्यामुळे ${sources.join(' आणि ')} आपल्या श्वासाच्या उंचीवर साचलेले आहेत.`,
    };
  }

  const parts = [];
  if (lowWind) {
    parts.push(`Light wind (${ws.toFixed(1)} km/h from ${dirLabel})`);
  } else {
    parts.push(`Steady ${ws.toFixed(1)} km/h breeze from ${dirLabel}`);
  }
  if (coolTrapping) {
    parts.push(`+ cool near-ground air is creating a lid that traps pollution low`);
  } else if (hum >= 68) {
    parts.push(`+ high humidity (${Math.round(hum)}%) is holding fine particles suspended`);
  }

  const sources = [];
  if (dustyRatio) sources.push('road & construction dust');
  if (dieselSpike) sources.push('heavy diesel traffic exhaust');
  if (!dustyRatio && !dieselSpike) sources.push('local traffic & evening/morning smoke');

  return {
    driverLabel: sources.map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' + '),
    headline: `${parts.join(' ')}, keeping ${sources.join(' and ')} close to street level.`,
  };
}
