/**
 * AirAware — Main Application Controller
 * Connects resilient Open-Meteo telemetry, localStorage persistence, bilingual English/Marathi UI,
 * safe-hours timeline, Breath Route comparison, home ventilation, community smoke spotter, and Care drawer.
 */

import {
  PRESET_LOCATIONS,
  ROUTE_NODES,
  CARE_DIRECTORY,
  HELPLINES,
  getSeededCommunityReports,
} from './locations.js';
import { t, buildWhatsAppMessage } from './i18n.js';
import {
  getAQIBand,
  calculateCigaretteEquivalence,
  formatWindDirection,
  formatHourLabel,
  computeSafeHours,
  computeRouteComparison,
  computeVentilationAdvice,
  explainAirConditions,
  safeNum,
} from './aqiEngine.js';
import { fetchResilientTelemetry } from './telemetryService.js';
import { renderTrendChart } from './chartView.js';

const STORAGE_KEYS = {
  LANG: 'airaware_lang_v1',
  LOC: 'airaware_loc_v1',
  GPS: 'airaware_gps_v1',
  PERSONA: 'airaware_persona_v1',
  REPORTS: 'airaware_reports_v1',
  UPVOTED: 'airaware_upvoted_v1',
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage limits gracefully
  }
}

const state = {
  lang: localStorage.getItem(STORAGE_KEYS.LANG) || 'en',
  locationId: localStorage.getItem(STORAGE_KEYS.LOC) || 'varale',
  gpsCoords: loadJSON(STORAGE_KEYS.GPS, null),
  persona: localStorage.getItem(STORAGE_KEYS.PERSONA) || 'seniors',
  selectedHourOffset: 0,
  routeStart: 'varale_phata',
  routeEnd: 'chakan_chowk',
  travelMode: 'scooter',
  departure: 'now',
  chartRange: '24h',
  chartPollutant: 'pm25',
  selectedReportCategory: 'burning',
  reports: loadJSON(STORAGE_KEYS.REPORTS, null) || getSeededCommunityReports(),
  upvotedIds: loadJSON(STORAGE_KEYS.UPVOTED, []),
  telemetry: null,
  deferredInstallPrompt: null,
};

// Persist initial seeded reports if none existed yet
if (!localStorage.getItem(STORAGE_KEYS.REPORTS)) {
  saveJSON(STORAGE_KEYS.REPORTS, state.reports);
}

const el = (id) => document.getElementById(id);

function showToast(msg) {
  const banner = el('toast-banner');
  if (!banner) return;
  banner.textContent = msg;
  banner.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => banner.classList.add('hidden'), 4200);
}

function getActiveLocationObj() {
  if (state.locationId === 'gps' && state.gpsCoords) {
    return {
      id: 'gps',
      lat: state.gpsCoords.lat,
      lon: state.gpsCoords.lon,
      name: {
        en: `${t('en', 'gpsActiveLabel')} (${state.gpsCoords.lat.toFixed(2)}, ${state.gpsCoords.lon.toFixed(2)})`,
        mr: `${t('mr', 'gpsActiveLabel')} (${state.gpsCoords.lat.toFixed(2)}, ${state.gpsCoords.lon.toFixed(2)})`,
      },
      shortName: { en: 'My GPS', mr: 'माझे GPS' },
      nearestPreset: findNearestPresetId(state.gpsCoords.lat, state.gpsCoords.lon),
      baseline: PRESET_LOCATIONS.varale.baseline,
    };
  }
  return PRESET_LOCATIONS[state.locationId] || PRESET_LOCATIONS.varale;
}

function findNearestPresetId(lat, lon) {
  let bestId = 'varale';
  let bestDist = Infinity;
  for (const loc of Object.values(PRESET_LOCATIONS)) {
    const d = Math.hypot(lat - loc.lat, lon - loc.lon);
    if (d < bestDist) {
      bestDist = d;
      bestId = loc.id;
    }
  }
  return bestId;
}

function getEffectiveAreaId() {
  const loc = getActiveLocationObj();
  return loc.id === 'gps' ? loc.nearestPreset || 'varale' : loc.id;
}

async function loadTelemetryAndRender() {
  const loc = getActiveLocationObj();
  state.telemetry = await fetchResilientTelemetry(loc);
  renderAll();
}

function renderAll() {
  if (!state.telemetry) return;
  const lang = state.lang;
  document.documentElement.lang = lang === 'mr' ? 'mr' : 'en';

  renderHeader();
  const safeHoursInfo = renderSafeHours();
  renderHero(safeHoursInfo);
  renderBreathRoute();
  renderHomeVentilation();
  renderCommunitySpotter();
  renderExplainerAndChart();
  renderCareDrawerContent();
  renderStaticLabels();
}

function renderStaticLabels() {
  const lang = state.lang;
  el('brand-subtitle').textContent = t(lang, 'brandSubtitle');
  el('install-pwa-btn').textContent = t(lang, 'installApp');
  el('footer-note').textContent = t(lang, 'footerNote');
  el('care-banner-title').textContent = t(lang, 'careTitle');
  el('care-banner-sub').textContent = t(lang, 'careSubtitle');
  el('open-care-btn-text').textContent = t(lang, 'openCareBtn');
  el('dock-report-lbl').textContent = lang === 'mr' ? 'नोंदवा' : 'Report';
  el('dock-care-lbl').textContent = lang === 'mr' ? 'मदत' : 'Care';
  el('dock-wa-lbl').textContent = 'WhatsApp';
}

function renderHeader() {
  const lang = state.lang;
  const mode = state.telemetry.sourceMode;

  // Telemetry Status Pill
  const badge = el('telemetry-badge');
  const badgeText = el('telemetry-badge-text');
  badge.className = 'status-pill ' + (mode === 'live' ? 'status-live' : mode === 'cached' ? 'status-cached' : 'status-offline');
  badgeText.textContent = mode === 'live' ? t(lang, 'liveBadge') : mode === 'cached' ? t(lang, 'cachedBadge') : t(lang, 'offlineBadge');

  // Language buttons
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  // GPS button state
  const gpsBtn = el('gps-btn');
  gpsBtn.classList.toggle('active', state.locationId === 'gps');
  el('gps-btn-text').textContent = t(lang, 'useGps');

  // Preset location pills
  const pillsWrap = el('preset-pills');
  pillsWrap.innerHTML = '';
  for (const loc of Object.values(PRESET_LOCATIONS)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `loc-pill${state.locationId === loc.id ? ' active' : ''}`;
    btn.textContent = loc.shortName[lang] || loc.shortName.en;
    btn.addEventListener('click', () => {
      state.locationId = loc.id;
      localStorage.setItem(STORAGE_KEYS.LOC, loc.id);
      loadTelemetryAndRender();
    });
    pillsWrap.appendChild(btn);
  }
}

function renderHero(safeHoursInfo) {
  const lang = state.lang;
  const loc = getActiveLocationObj();
  const cur = state.telemetry.current;
  const aqi = safeNum(cur.aqi, 80);
  const band = cur.band || getAQIBand(aqi);

  el('hero-aqi-label').textContent = t(lang, 'aqiLabel');
  el('hero-location-name').textContent = loc.name[lang] || loc.name.en;
  const timeStr = new Date(state.telemetry.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  el('hero-updated-text').textContent = `${t(lang, 'updatedAt')}: ${timeStr}`;

  const bandPill = el('hero-band-pill');
  bandPill.textContent = t(lang, `band_${band.key}`);
  bandPill.style.background = band.bg;
  bandPill.style.color = band.text;
  bandPill.style.borderColor = band.border;

  // Update SVG Semi-Circular Gauge (arc path length ~ 270.2)
  const arcTotal = 270.2;
  const ratio = Math.max(0.03, Math.min(1, aqi / 400));
  const arcFill = el('gauge-arc-fill');
  arcFill.setAttribute('stroke', band.color);
  arcFill.setAttribute('stroke-dashoffset', String(arcTotal * (1 - ratio)));

  // Move indicator dot along semicircle (center 110,114 radius 86, angle PI -> 0)
  const theta = Math.PI * (1 - ratio);
  const dotX = 110 + 86 * Math.cos(theta);
  const dotY = 114 - 86 * Math.sin(theta);
  const dot = el('gauge-dot');
  dot.setAttribute('cx', dotX.toFixed(1));
  dot.setAttribute('cy', dotY.toFixed(1));
  dot.setAttribute('stroke', band.color);

  el('gauge-aqi-num').textContent = String(aqi);
  el('hero-advice-text').textContent = t(lang, `heroAdvice_${band.key}`);

  // Telemetry chips
  el('culprit-title').textContent = t(lang, 'mainCulprit');
  el('culprit-value').textContent = t(lang, `culprit_${cur.primaryPollutant || 'pm25'}`);
  el('wind-title').textContent = t(lang, 'windLabel');
  el('wind-value').textContent = `${safeNum(cur.windSpeed, 6).toFixed(1)} km/h ${formatWindDirection(cur.windDir, lang)}`;
  el('humidity-title').textContent = t(lang, 'humidityLabel');
  el('humidity-value').textContent = `${Math.round(safeNum(cur.humidity, 55))}%`;
  el('temp-title').textContent = t(lang, 'tempLabel');
  el('temp-value').textContent = `${Math.round(safeNum(cur.temp, 24))}°C`;

  // Cigarette Equivalence (6-hour outdoor breathing)
  const { cigarettes, meterPct } = calculateCigaretteEquivalence(cur.pm25, 6);
  el('lung-meter-title').textContent = t(lang, 'lungMeterTitle');
  el('lung-meter-text').textContent = t(lang, 'lungMeterText', { hours: 6, cigs: cigarettes });
  el('lung-meter-sub').textContent = t(lang, 'lungMeterSub');
  el('lung-meter-fill').style.width = `${Math.max(8, meterPct)}%`;

  // WhatsApp Alert URL
  const maskAdvice = aqi >= 150 ? t(lang, 'mask_n95') : aqi >= 90 ? t(lang, 'mask_cloth') : t(lang, 'mask_none');
  const waText = buildWhatsAppMessage({
    lang,
    locationName: loc.shortName[lang] || loc.shortName.en,
    aqi,
    bandLabel: t(lang, `band_${band.key}`),
    cigs6h: cigarettes,
    safeWindowText: safeHoursInfo.safeWindowText,
    maskLabel: maskAdvice,
  });
  const waUrl = `https://wa.me/?text=${encodeURIComponent(waText)}`;
  el('whatsapp-share-btn').href = waUrl;
  el('whatsapp-btn-text').textContent = t(lang, 'shareWhatsApp');
  el('copy-btn-text').textContent = t(lang, 'copyAlert');
  el('dock-wa-btn').href = waUrl;
  el('copy-alert-btn').dataset.copyText = waText;
}

function renderSafeHours() {
  const lang = state.lang;
  el('safe-hours-title').textContent = t(lang, 'safeHoursTitle');
  el('safe-hours-sub').textContent = t(lang, 'safeHoursSubtitle');
  el('leg-clean').textContent = t(lang, 'cleanWindowBadge');
  el('leg-trap').textContent = t(lang, 'smogTrapBadge');
  el('rec-win-label').textContent = t(lang, 'recommendedWindowLabel');
  el('avoid-win-label').textContent = t(lang, 'avoidWindowLabel');

  // Persona Tabs
  const personaKeys = ['seniors', 'riders', 'children', 'workers'];
  const tabsWrap = el('persona-tabs');
  tabsWrap.innerHTML = '';
  for (const pKey of personaKeys) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = `seg-btn${state.persona === pKey ? ' active' : ''}`;
    btn.setAttribute('aria-selected', String(state.persona === pKey));
    btn.textContent = t(lang, `persona_${pKey}`);
    btn.addEventListener('click', () => {
      state.persona = pKey;
      localStorage.setItem(STORAGE_KEYS.PERSONA, pKey);
      renderAll();
    });
    tabsWrap.appendChild(btn);
  }

  const info = computeSafeHours(state.telemetry.hourly24, state.persona, lang);
  el('rec-win-val').textContent = info.safeWindowText;
  el('avoid-win-val').textContent = info.avoidWindowText;

  // Render 24 interactive bars
  const barsWrap = el('hourly-bars');
  barsWrap.innerHTML = '';
  const maxEff = Math.max(180, ...info.hours.map((h) => h.effectiveAqi));

  info.hours.forEach((hObj, idx) => {
    const col = document.createElement('button');
    col.type = 'button';
    col.className = `hour-col${state.selectedHourOffset === idx ? ' selected' : ''}`;
    col.setAttribute('aria-label', `${formatHourLabel(hObj.hour, lang)} AQI ${hObj.aqi}`);

    const bar = document.createElement('span');
    bar.className = 'hour-bar';
    const pctH = Math.max(16, Math.round((hObj.effectiveAqi / maxEff) * 76));
    bar.style.height = `${pctH}px`;
    const barBand = getAQIBand(hObj.effectiveAqi);
    bar.style.background = hObj.isClean ? '#059669' : hObj.isSmogTrap ? '#dc2626' : barBand.color;

    const lbl = document.createElement('span');
    lbl.className = 'hour-lbl';
    lbl.textContent = idx % 3 === 0 ? `${hObj.hour}` : '';

    col.appendChild(bar);
    col.appendChild(lbl);
    col.addEventListener('click', () => {
      state.selectedHourOffset = idx;
      renderSafeHours();
    });
    barsWrap.appendChild(col);
  });

  const sel = info.hours[state.selectedHourOffset] || info.hours[0];
  const selBand = getAQIBand(sel.aqi);
  el('sel-hour-badge').textContent = `${t(lang, 'selectedHourLabel')}: ${formatHourLabel(sel.hour, lang)}`;
  el('sel-hour-detail').textContent = `AQI ${sel.aqi} (${t(lang, `band_${selBand.key}`)}) · ${t(lang, 'windLabel')}: ${sel.windSpeed} km/h`;
  el('persona-tip-text').textContent = t(lang, `personaTip_${state.persona}`);

  return info;
}

function renderBreathRoute() {
  const lang = state.lang;
  el('route-title').textContent = t(lang, 'routeTitle');
  el('route-sub').textContent = t(lang, 'routeSubtitle');
  el('lbl-start').textContent = t(lang, 'startPoint');
  el('lbl-dest').textContent = t(lang, 'destination');
  el('lbl-mode').textContent = t(lang, 'travelMode');
  el('lbl-dep').textContent = t(lang, 'departureTime');
  el('route-a-label').textContent = t(lang, 'routeALabel');
  el('route-b-label').textContent = t(lang, 'routeBLabel');
  el('mask-advice-label').textContent = `${t(lang, 'maskNeeded')}:`;

  // Populate Start & End dropdowns without losing selection
  const startSel = el('route-start');
  const endSel = el('route-end');
  [startSel, endSel].forEach((selectEl, sIdx) => {
    const curVal = sIdx === 0 ? state.routeStart : state.routeEnd;
    selectEl.innerHTML = '';
    for (const node of ROUTE_NODES) {
      const opt = document.createElement('option');
      opt.value = node.id;
      opt.textContent = node.name[lang] || node.name.en;
      if (node.id === curVal) opt.selected = true;
      selectEl.appendChild(opt);
    }
  });

  // Travel Mode pills
  const modeWrap = el('mode-pills');
  modeWrap.innerHTML = '';
  for (const mKey of ['scooter', 'walk', 'car']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pill-btn${state.travelMode === mKey ? ' active' : ''}`;
    btn.textContent = t(lang, `mode_${mKey}`);
    btn.addEventListener('click', () => {
      state.travelMode = mKey;
      renderBreathRoute();
    });
    modeWrap.appendChild(btn);
  }

  // Departure Time pills
  const depWrap = el('dep-pills');
  depWrap.innerHTML = '';
  for (const dKey of ['now', 'delay2h']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pill-btn${state.departure === dKey ? ' active' : ''}`;
    btn.textContent = t(lang, dKey === 'now' ? 'leaveNow' : 'delay2h');
    btn.addEventListener('click', () => {
      state.departure = dKey;
      renderBreathRoute();
    });
    depWrap.appendChild(btn);
  }

  const res = computeRouteComparison({
    startId: state.routeStart,
    endId: state.routeEnd,
    mode: state.travelMode,
    departure: state.departure,
    hourly24: state.telemetry.hourly24,
  });

  const sameNote = el('route-same-note');
  if (res.sameNode) {
    sameNote.textContent = t(lang, 'routeSameWarn');
    sameNote.classList.remove('hidden');
  } else {
    sameNote.classList.add('hidden');
  }

  const startName = ROUTE_NODES.find((n) => n.id === state.routeStart)?.name[lang] || '';
  const endName = ROUTE_NODES.find((n) => n.id === state.routeEnd)?.name[lang] || '';

  el('route-a-street').textContent = res.pairProfile
    ? res.pairProfile.routeA[lang]
    : lang === 'mr'
      ? `${startName} → ${endName} (मुख्य हायवे / MIDC मार्ग)`
      : `${startName} → ${endName} (Main Highway / Industrial Stretch)`;

  el('route-b-street').textContent = res.pairProfile
    ? res.pairProfile.routeB[lang]
    : lang === 'mr'
      ? `${startName} → ${endName} (अंतर्गत हिरवा पर्यायी मार्ग)`
      : `${startName} → ${endName} (Green / Internal Bypass Lane)`;

  el('route-a-meta').textContent = `${res.kmA} km · ~${res.minsA} min`;
  el('route-b-meta').textContent = `${res.kmB} km · ~${res.minsB} min`;

  el('route-a-bar').style.width = '100%';
  el('route-b-bar').style.width = `${Math.max(22, 100 - res.pctSaved)}%`;
  el('route-a-dose').textContent = `${res.doseA} µg PM2.5`;
  el('route-b-dose').textContent = `${res.doseB} µg PM2.5`;
  el('route-saved-badge').textContent = t(lang, 'exposureSaved', { pct: res.pctSaved });
  el('mask-advice-val').textContent = t(lang, `mask_${res.maskLevel}`);

  const delayEl = el('delay-delta-text');
  if (state.departure === 'delay2h') {
    const sign = res.delayDeltaPct > 0 ? `+${res.delayDeltaPct}` : String(res.delayDeltaPct);
    delayEl.textContent = t(lang, 'delayBonusText', { delta: sign });
    delayEl.classList.remove('hidden');
  } else {
    delayEl.classList.add('hidden');
  }
}

function renderHomeVentilation() {
  const lang = state.lang;
  const cur = state.telemetry.current;
  const hour = new Date().getHours();

  el('home-title').textContent = t(lang, 'homeTitle');
  el('home-sub').textContent = t(lang, 'homeSubtitle');
  el('home-tips-heading').textContent = t(lang, 'homeTipsTitle');

  const advice = computeVentilationAdvice({
    aqi: cur.aqi,
    pm10: cur.pm10,
    windSpeed: cur.windSpeed,
    hour,
  });

  const card = el('vent-status-card');
  card.className = `vent-banner vent-${advice.statusKey}`;
  el('vent-status-title').textContent = t(lang, `winStatus_${advice.statusKey}`);
  el('vent-status-desc').textContent = t(lang, `winDesc_${advice.statusKey}`);

  const ul = el('home-tips-list');
  ul.innerHTML = '';
  for (const tip of advice.tips[lang] || advice.tips.en) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="check-dot" aria-hidden="true">✓</span><span></span>`;
    li.querySelector('span:last-child').textContent = tip;
    ul.appendChild(li);
  }
}

function formatRelativeTime(createdAt, lang) {
  const mins = Math.max(0, Math.round((Date.now() - createdAt) / 60000));
  if (mins < 2) return t(lang, 'justNow');
  if (mins < 60) return t(lang, 'minsAgo', { m: mins });
  return t(lang, 'hrsAgo', { h: Math.round(mins / 60) });
}

function renderCommunitySpotter() {
  const lang = state.lang;
  const areaId = getEffectiveAreaId();
  const locName = (PRESET_LOCATIONS[areaId]?.shortName[lang]) || 'Varale';

  el('spotter-title').textContent = t(lang, 'spotterTitle');
  el('spotter-sub').textContent = t(lang, 'spotterSubtitle');
  el('open-report-modal-btn').textContent = t(lang, 'reportBtn');

  // Filter & sort reports so current neighborhood appears first
  const areaReports = state.reports.filter((r) => r.areaId === areaId);
  const clusterBanner = el('cluster-banner');
  if (areaReports.length >= 3) {
    el('cluster-title').textContent = t(lang, 'clusterAlertTitle', { count: areaReports.length, area: locName });
    el('cluster-body').textContent = t(lang, 'clusterAlertBody');
    clusterBanner.classList.remove('hidden');
  } else {
    clusterBanner.classList.add('hidden');
  }

  const sorted = [...state.reports].sort((a, b) => {
    const aMatch = a.areaId === areaId ? 1 : 0;
    const bMatch = b.areaId === areaId ? 1 : 0;
    if (aMatch !== bMatch) return bMatch - aMatch;
    return b.createdAt - a.createdAt;
  });

  const feed = el('community-feed');
  feed.innerHTML = '';

  for (const item of sorted) {
    const isConfirmed = state.upvotedIds.includes(item.id);
    const areaLabel = PRESET_LOCATIONS[item.areaId]?.shortName[lang] || item.areaId;
    const landmarkText = typeof item.landmark === 'string'
      ? item.landmark
      : item.landmark?.[lang] || item.landmark?.en || areaLabel;

    const row = document.createElement('div');
    row.className = 'feed-item';

    const left = document.createElement('div');
    const catSpan = document.createElement('span');
    catSpan.className = 'feed-cat';
    catSpan.textContent = t(lang, `cat_${item.category}`);

    const noteP = document.createElement('p');
    noteP.className = 'feed-note';
    noteP.textContent = landmarkText;

    const metaP = document.createElement('p');
    metaP.className = 'feed-meta';
    metaP.textContent = `${areaLabel} · ${t(lang, 'kmAway', { km: item.distanceKm })} · ${formatRelativeTime(item.createdAt, lang)}`;

    left.append(catSpan, noteP, metaP);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `confirm-btn${isConfirmed ? ' confirmed' : ''}`;
    btn.textContent = `${isConfirmed ? t(lang, 'confirmedBtn') : t(lang, 'confirmBtn')} (${item.confirmations})`;
    btn.addEventListener('click', () => toggleConfirmReport(item.id));

    row.append(left, btn);
    feed.appendChild(row);
  }
}

function toggleConfirmReport(reportId) {
  const idx = state.upvotedIds.indexOf(reportId);
  const report = state.reports.find((r) => r.id === reportId);
  if (!report) return;

  if (idx >= 0) {
    state.upvotedIds.splice(idx, 1);
    report.confirmations = Math.max(1, report.confirmations - 1);
  } else {
    state.upvotedIds.push(reportId);
    report.confirmations += 1;
  }
  saveJSON(STORAGE_KEYS.UPVOTED, state.upvotedIds);
  saveJSON(STORAGE_KEYS.REPORTS, state.reports);
  renderCommunitySpotter();
}

function renderExplainerAndChart() {
  const lang = state.lang;
  const cur = state.telemetry.current;

  el('explainer-title').textContent = t(lang, 'explainerTitle');
  el('explainer-sub').textContent = t(lang, 'explainerSubtitle');
  el('source-badge-lbl').textContent = t(lang, 'sourceBadge');
  el('tab-24h').textContent = t(lang, 'tab24h');
  el('tab-7d').textContent = t(lang, 'tab7d');

  const exp = explainAirConditions(
    {
      pm25: cur.pm25,
      pm10: cur.pm10,
      no2: cur.no2,
      windSpeed: cur.windSpeed,
      windDir: cur.windDir,
      humidity: cur.humidity,
      temp: cur.temp,
      hour: new Date().getHours(),
    },
    lang
  );

  el('source-driver-val').textContent = exp.driverLabel;
  el('explainer-headline').textContent = exp.headline;

  document.querySelectorAll('#chart-range-tabs .pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.range === state.chartRange);
  });
  document.querySelectorAll('#chart-pollutant-tabs .pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.pol === state.chartPollutant);
  });

  const series = state.chartRange === '24h' ? state.telemetry.hourly24 : state.telemetry.daily7;
  const labels = series.map((item) => item.label);
  const values = series.map((item) => safeNum(item[state.chartPollutant], 0));

  renderTrendChart({
    canvas: el('trend-chart'),
    labels,
    values,
    pollutantKey: state.chartPollutant,
    labelTitle: t(lang, `pollutant_${state.chartPollutant}`),
  });
}

function renderCareDrawerContent() {
  const lang = state.lang;
  const areaId = getEffectiveAreaId();
  const dir = CARE_DIRECTORY[areaId] || CARE_DIRECTORY.varale;

  el('drawer-care-title').textContent = t(lang, 'careTitle');
  el('drawer-care-sub').textContent = t(lang, 'careSubtitle');

  const body = el('care-drawer-body');
  body.innerHTML = '';

  const buildSection = (titleText, items, isHelpline = false) => {
    const wrap = document.createElement('div');
    const h = document.createElement('h4');
    h.className = 'care-group-title';
    h.textContent = titleText;
    wrap.appendChild(h);

    for (const item of items) {
      const card = document.createElement('div');
      card.className = 'care-item';
      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = isHelpline ? item.name[lang] : item.name;
      const span = document.createElement('span');
      span.textContent = isHelpline ? item.number : item.note[lang];
      info.append(strong, span);

      const link = document.createElement('a');
      link.className = 'care-link';
      if (isHelpline) {
        link.href = `tel:${item.tel}`;
        link.textContent = t(lang, 'callBtn');
      } else {
        link.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.query)}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = t(lang, 'directionsBtn');
      }
      card.append(info, link);
      wrap.appendChild(card);
    }
    return wrap;
  };

  body.appendChild(buildSection(t(lang, 'pharmaciesTitle'), dir.pharmacies, false));
  body.appendChild(buildSection(t(lang, 'clinicsTitle'), dir.clinics, false));
  body.appendChild(buildSection(t(lang, 'helplinesTitle'), HELPLINES, true));
}

function renderReportModalCategories() {
  const lang = state.lang;
  el('modal-title').textContent = t(lang, 'modalTitle');
  el('modal-cat-lbl').textContent = t(lang, 'modalCategory');
  el('modal-landmark-lbl').textContent = t(lang, 'modalLandmark');
  el('report-landmark-input').placeholder = t(lang, 'modalLandmarkPlaceholder');
  el('cancel-report-btn').textContent = t(lang, 'modalCancel');
  el('submit-report-btn').textContent = t(lang, 'modalSubmit');

  const grid = el('report-categories');
  grid.innerHTML = '';
  for (const cat of ['burning', 'dust', 'factory', 'traffic']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-btn${state.selectedReportCategory === cat ? ' active' : ''}`;
    btn.textContent = t(lang, `cat_${cat}`);
    btn.addEventListener('click', () => {
      state.selectedReportCategory = cat;
      renderReportModalCategories();
    });
    grid.appendChild(btn);
  }
}

function bindEvents() {
  // Language switch
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      localStorage.setItem(STORAGE_KEYS.LANG, state.lang);
      renderAll();
    });
  });

  // GPS Locator
  el('gps-btn').addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast(t(state.lang, 'gpsDenied'));
      return;
    }
    el('gps-btn-text').textContent = t(state.lang, 'locatingGps');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.gpsCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        state.locationId = 'gps';
        saveJSON(STORAGE_KEYS.GPS, state.gpsCoords);
        localStorage.setItem(STORAGE_KEYS.LOC, 'gps');
        loadTelemetryAndRender();
      },
      () => {
        el('gps-btn-text').textContent = t(state.lang, 'useGps');
        showToast(t(state.lang, 'gpsDenied'));
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 }
    );
  });

  // Copy WhatsApp message fallback
  el('copy-alert-btn').addEventListener('click', async () => {
    const txt = el('copy-alert-btn').dataset.copyText || '';
    try {
      await navigator.clipboard.writeText(txt);
      showToast(t(state.lang, 'copiedToast'));
    } catch {
      showToast(txt.slice(0, 120) + '...');
    }
  });

  // Breath Route controls
  el('route-start').addEventListener('change', (e) => {
    state.routeStart = e.target.value;
    renderBreathRoute();
  });
  el('route-end').addEventListener('change', (e) => {
    state.routeEnd = e.target.value;
    renderBreathRoute();
  });
  el('swap-route-btn').addEventListener('click', () => {
    const prevStart = state.routeStart;
    state.routeStart = state.routeEnd;
    state.routeEnd = prevStart;
    renderBreathRoute();
  });

  // Chart range & pollutant tabs
  document.querySelectorAll('#chart-range-tabs .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chartRange = btn.dataset.range;
      renderExplainerAndChart();
    });
  });
  document.querySelectorAll('#chart-pollutant-tabs .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chartPollutant = btn.dataset.pol;
      renderExplainerAndChart();
    });
  });

  // Report modal open/close/submit
  const openReport = () => {
    renderReportModalCategories();
    el('report-modal').classList.remove('hidden');
  };
  const closeReport = () => el('report-modal').classList.add('hidden');

  el('open-report-modal-btn').addEventListener('click', openReport);
  el('dock-report-btn').addEventListener('click', openReport);
  el('close-report-modal-btn').addEventListener('click', closeReport);
  el('cancel-report-btn').addEventListener('click', closeReport);
  el('report-modal').addEventListener('click', (e) => {
    if (e.target === el('report-modal')) closeReport();
  });

  el('report-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const note = el('report-landmark-input').value.trim();
    const areaId = getEffectiveAreaId();
    const areaShort = PRESET_LOCATIONS[areaId]?.shortName[state.lang] || 'Local Area';
    const newReport = {
      id: `user-${Date.now()}`,
      areaId,
      category: state.selectedReportCategory,
      landmark: note || `${t(state.lang, `cat_${state.selectedReportCategory}`)} — ${areaShort}`,
      distanceKm: Number((0.2 + Math.random() * 1.1).toFixed(1)),
      createdAt: Date.now(),
      confirmations: 1,
      isSeed: false,
    };
    state.reports.unshift(newReport);
    saveJSON(STORAGE_KEYS.REPORTS, state.reports);
    el('report-landmark-input').value = '';
    closeReport();
    renderCommunitySpotter();
  });

  // Care drawer open/close
  const openCare = () => {
    renderCareDrawerContent();
    el('care-drawer').classList.remove('hidden');
  };
  const closeCare = () => el('care-drawer').classList.add('hidden');

  el('open-care-drawer-btn').addEventListener('click', openCare);
  el('dock-care-btn').addEventListener('click', openCare);
  el('close-care-drawer-btn').addEventListener('click', closeCare);
  el('care-drawer').addEventListener('click', (e) => {
    if (e.target === el('care-drawer')) closeCare();
  });

  // PWA Install Prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    el('install-pwa-btn').classList.remove('hidden');
  });
  el('install-pwa-btn').addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    el('install-pwa-btn').classList.add('hidden');
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration fails silently in unsupported/insecure contexts
    });
  }
}

// Boot application
bindEvents();
registerServiceWorker();
loadTelemetryAndRender();
