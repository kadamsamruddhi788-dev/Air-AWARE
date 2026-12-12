/**
 * Bilingual Dictionary (English & Natural Everyday Marathi)
 * Designed to avoid technical jargon and give residents clear daily actions.
 */

export const TRANSLATIONS = {
  en: {
    brandSubtitle: 'Local Air & Health Action',
    liveBadge: 'LIVE TELEMETRY',
    cachedBadge: 'CACHED DATA',
    offlineBadge: 'OFFLINE CACHE',
    useGps: 'Use My GPS',
    locatingGps: 'Finding GPS...',
    gpsDenied: 'GPS permission declined or unavailable. Showing saved local corridor.',
    gpsActiveLabel: 'Near Your GPS Location',
    updatedAt: 'Updated',
    installApp: 'Install App',

    // AQI Bands
    band_good: 'Good',
    band_moderate: 'Moderate',
    band_poor: 'Poor',
    band_unhealthy: 'Unhealthy',
    band_severe: 'Severe',

    // Hero card
    aqiLabel: 'Local Air Index',
    mainCulprit: 'Main Culprit',
    windLabel: 'Wind',
    humidityLabel: 'Humidity',
    tempLabel: 'Temp',
    culprit_pm25: 'PM2.5 Smoke & Fine Soot',
    culprit_pm10: 'PM10 Road & Quarry Dust',
    culprit_no2: 'NO₂ Diesel & Traffic Exhaust',
    culprit_o3: 'Ground Ozone (Midday Sun)',
    culprit_so2: 'Industrial Sulphur Fumes',
    culprit_co: 'Traffic Carbon Monoxide',

    lungMeterTitle: 'Daily Lung-Load Meter',
    lungMeterText: 'Breathing today’s outdoor air for {hours} hours ≈ {cigs} cigarettes',
    lungMeterSub: 'Based on fine PM2.5 particles entering deep lungs (Berkeley Earth scale).',

    heroAdvice_good: 'Air is clean and fresh. Great time for outdoor walks, exercise, and opening home windows.',
    heroAdvice_moderate: 'Acceptable for most people, though roadside dust can irritate sensitive lungs and elders.',
    heroAdvice_poor: 'Heavy dust and morning smoke trapped near ground. Sensitive groups should cut outdoor exertion.',
    heroAdvice_unhealthy: 'Unhealthy air! Wear an N95 mask on two-wheelers, keep roadside windows shut, and avoid morning walks.',
    heroAdvice_severe: 'Health alert: Very high smoke & dust. Stay indoors if possible, use N95 outdoors, and keep elders/kids inside.',

    shareWhatsApp: 'Share Alert on WhatsApp',
    copyAlert: 'Copy Text',
    copiedToast: 'Alert copied to clipboard!',

    // Safe Hours Timeline
    safeHoursTitle: 'Best Time to Step Out Today',
    safeHoursSubtitle: '24-hour local air quality forecast — tap any hour bar to inspect.',
    smogTrapBadge: '6–9 AM Winter Smog Trap',
    cleanWindowBadge: 'Cleaner Window',
    recommendedWindowLabel: 'Best Window for You',
    avoidWindowLabel: 'Avoid / Wear Mask',
    selectedHourLabel: 'Selected Hour',
    persona_seniors: 'Seniors & Walkers',
    persona_riders: '2-Wheeler Riders',
    persona_children: 'School Kids',
    persona_workers: 'Outdoor Workers',

    personaTip_seniors: 'Cool morning air traps smoke near ground until 9 AM. Shift morning walks to the afternoon/early evening clean window.',
    personaTip_riders: 'Riding a scooter at 40 km/h doubles dust inhalation behind trucks. Wear a snug N95 mask & visor on MIDC/highway stretches.',
    personaTip_children: 'Kids breathe faster per kg of body weight. Avoid outdoor morning assembly during 6–9 AM smog peaks; prefer afternoon play.',
    personaTip_workers: 'Take 10-minute shade breaks every hour, wet down dusty work zones if possible, and wear an N95 mask near construction or traffic.',

    // Breath Route Advisor
    routeTitle: 'Hyper-Local "Breath Route" Advisor',
    routeSubtitle: 'Compare Highway/MIDC corridors vs. calmer green bypass roads before you ride or walk.',
    startPoint: 'Start Point',
    destination: 'Destination',
    swapRoutes: 'Swap',
    travelMode: 'Travel Mode',
    mode_scooter: 'Two-Wheeler / Scooter',
    mode_walk: 'Walking / Jogging',
    mode_car: 'Car / Closed Bus',
    departureTime: 'Departure Time',
    leaveNow: 'Leave Now',
    delay2h: 'Delay by 2 Hours',
    routeALabel: 'Route A: Highway / MIDC Main',
    routeBLabel: 'Route B: Green / Bypass Road',
    exposureSaved: '{pct}% Less PM2.5 Inhaled',
    maskNeeded: 'Mask Advice',
    mask_none: 'No mask needed (Optional cloth)',
    mask_cloth: '3-Ply or Clean Cotton Mask',
    mask_n95: 'N95 / KN95 Mask Strongly Advised',
    routeSameWarn: 'Start and destination are the same — showing local stretch estimate.',
    delayBonusText: 'Waiting 2 hours changes your exposure by {delta}% due to shifting wind & traffic.',

    // Home Ventilation
    homeTitle: 'Zero-Cost Home Ventilation & Window Advisor',
    homeSubtitle: 'Practical steps for local homes — no expensive air purifier needed.',
    winStatus_close: 'Keep Road-Facing Windows Closed Now',
    winStatus_open: 'Open Windows Now for Cross-Ventilation',
    winStatus_back: 'Open Only Back / Courtyard Windows Briefly',
    winDesc_close: 'High outdoor road dust (PM10) or stagnant smoke can enter quickly. Wait for the afternoon breeze to clear the air.',
    winDesc_open: 'Outdoor air is currently cleaner and breezy! Open opposite windows for 20–30 minutes to flush out indoor cooking smoke.',
    winDesc_back: 'Roadside traffic dust is high, so keep front grills shut. Briefly open rear windows away from the road for fresh airflow.',
    homeTipsTitle: 'Zero-Cost Household Checklist',

    // Community Spotter
    spotterTitle: 'Neighborhood Smoke, Burning & Dust Spotter',
    spotterSubtitle: '10-second community alert — help neighbors avoid sudden local smoke or dust plumes.',
    reportBtn: '+ Report Local Smoke / Dust',
    clusterAlertTitle: 'Cluster Alert: {count} active reports near {area}!',
    clusterAlertBody: 'Multiple neighbors confirmed smoke or heavy dust in this zone. Keep roadside windows closed and wear a mask outside.',
    confirmBtn: 'Still Happening',
    confirmedBtn: 'Confirmed',
    cat_burning: 'Open Garbage Burning',
    cat_dust: 'Road / Construction Dust',
    cat_factory: 'Factory / MIDC Smoke',
    cat_traffic: 'Heavy Diesel Traffic',
    modalTitle: 'Report Air Hazard (10 Seconds)',
    modalCategory: '1. What is happening?',
    modalLandmark: '2. Nearby landmark (optional)',
    modalLandmarkPlaceholder: 'e.g., Near Varale Phata, Talegaon MIDC gate...',
    modalSubmit: 'Post Community Alert',
    modalCancel: 'Cancel',
    justNow: 'Just now',
    minsAgo: '{m}m ago',
    hrsAgo: '{h}h ago',
    kmAway: '{km} km away',

    // Explainer & Chart
    explainerTitle: 'Why Is the Air Like This?',
    explainerSubtitle: 'Plain-language weather & pollution breakdown + 24h / 7-day trend.',
    tab24h: 'Hourly Forecast (24h)',
    tab7d: 'Weekly Trend (7d)',
    pollutant_pm25: 'PM2.5 (Fine Smoke)',
    pollutant_pm10: 'PM10 (Road Dust)',
    pollutant_no2: 'NO₂ (Diesel Gas)',
    sourceBadge: 'Primary Local Driver',

    // Emergency & Care Drawer
    careTitle: 'Emergency & Nearby Care',
    careSubtitle: 'Pharmacies with N95 masks/inhalers, health centers & pollution helplines.',
    openCareBtn: 'Care, Masks & Helplines',
    closeBtn: 'Close',
    directionsBtn: 'Directions',
    callBtn: 'Call',
    pharmaciesTitle: 'Pharmacies (N95 Masks & Inhalers)',
    clinicsTitle: 'Primary Health Centers & Hospitals',
    helplinesTitle: 'Civic & Emergency Helplines',

    // Footer
    footerNote: 'AirAware Civic PWA · Live data via Open-Meteo Air Quality API with resilient offline local cache.',
  },

  mr: {
    brandSubtitle: 'स्थानिक हवा व आरोग्य मार्गदर्शक',
    liveBadge: 'थेट माहिती (LIVE)',
    cachedBadge: 'साठवलेली माहिती',
    offlineBadge: 'ऑफलाइन मोड',
    useGps: 'माझे GPS वापरा',
    locatingGps: 'लोकेशन शोधत आहे...',
    gpsDenied: 'GPS परवानगी नाकारली किंवा उपलब्ध नाही. जतन केलेला विभाग दाखवत आहे.',
    gpsActiveLabel: 'तुमच्या GPS जवळची हवा',
    updatedAt: 'अद्ययावत',
    installApp: 'अ‍ॅप इन्स्टॉल करा',

    // AQI Bands
    band_good: 'चांगली (Good)',
    band_moderate: 'मध्यम (Moderate)',
    band_poor: 'खराब (Poor)',
    band_unhealthy: 'अस्वास्थ्यकर',
    band_severe: 'अतिगंभीर (Severe)',

    // Hero card
    aqiLabel: 'स्थानिक हवा गुणवत्ता (AQI)',
    mainCulprit: 'मुख्य कारण',
    windLabel: 'वारा',
    humidityLabel: 'आर्द्रता',
    tempLabel: 'तापमान',
    culprit_pm25: 'PM2.5 सूक्ष्म धूर आणि काजळी',
    culprit_pm10: 'PM10 रस्त्यावरची व बांधकामाची धूळ',
    culprit_no2: 'NO₂ डिझेल व वाहतूक धूर',
    culprit_o3: 'दुपारचा ओझोन थर',
    culprit_so2: 'औद्योगिक सल्फर धूर',
    culprit_co: 'वाहनांचा कार्बन मोनॉक्साईड',

    lungMeterTitle: 'दैनिक फुफ्फुस भार मीटर',
    lungMeterText: 'आजची बाहेरील हवा {hours} तास श्वासात घेतल्यास ≈ {cigs} सिगारेट ओढण्याइतका भार',
    lungMeterSub: 'फुफ्फुसांत खोलवर जाणाऱ्या PM2.5 कणांवर आधारित सोपी तुलना.',

    heroAdvice_good: 'हवा स्वच्छ आणि ताजी आहे. बाहेर चालणे, व्यायाम आणि घराच्या खिडक्या उघडण्यासाठी उत्तम वेळ.',
    heroAdvice_moderate: 'सर्वसामान्यांसाठी ठीक आहे, पण रस्त्यावरच्या धुळीमुळे ज्येष्ठ नागरिक व दम्याचा त्रास असणाऱ्यांना त्रास होऊ शकतो.',
    heroAdvice_poor: 'जमिनीजवळ धूळ आणि सकाळचा धूर साचला आहे. संवेदनशील व्यक्तींनी बाहेरचे कष्टाचे काम कमी करावे.',
    heroAdvice_unhealthy: 'हवा अस्वास्थ्यकर आहे! दुचाकीवर N95 मास्क वापरा, रस्त्याकडील खिडक्या बंद ठेवा आणि सकाळची फेरी टाळा.',
    heroAdvice_severe: 'आरोग्य इशारा: धूर व धुळीचे प्रमाण खूप जास्त आहे. शक्यतो घरातच राहा आणि बाहेर पडताना N95 मास्क वापरा.',

    shareWhatsApp: 'WhatsApp वर इशारा पाठवा',
    copyAlert: 'मजकूर कॉपी करा',
    copiedToast: 'संदेश कॉपी झाला आहे!',

    // Safe Hours Timeline
    safeHoursTitle: 'आज बाहेर पडण्याची सर्वोत्तम वेळ',
    safeHoursSubtitle: '२४ तासांचा तासनिहाय हवा अंदाज — माहिती पाहण्यासाठी कोणत्याही तासावर टॅप करा.',
    smogTrapBadge: 'सकाळी ६–९ धुके व धूर सापळा',
    cleanWindowBadge: 'स्वच्छ हवा वेळ',
    recommendedWindowLabel: 'तुमच्यासाठी सुरक्षित वेळ',
    avoidWindowLabel: 'टाळा / मास्क वापरा',
    selectedHourLabel: 'निवडलेला तास',
    persona_seniors: 'ज्येष्ठ नागरिक व मॉर्निंग वॉक',
    persona_riders: 'दुचाकीस्वार व प्रवासी',
    persona_children: 'शाळकरी मुले व पालक',
    persona_workers: 'बाहेरील कामगार व शेतकरी',

    personaTip_seniors: 'थंड सकाळी ९ वाजेपर्यंत धूर जमिनीजवळ साचतो. मॉर्निंग वॉकऐवजी दुपारच्या किंवा संध्याकाळच्या स्वच्छ वेळेत फिरायला जा.',
    personaTip_riders: 'ट्रक-बसच्या मागे ४० किमी वेगाने दुचाकी चालवताना धुळीचा त्रास दुप्पट होतो. MIDC आणि हायवेवर N95 मास्क व हेल्मेट व्हिझर लावा.',
    personaTip_children: 'मुलांचा श्वासोच्छ्वास वेगाने होतो. सकाळी ६ ते ९ या धुक्याच्या वेळेत मैदानावरील खेळ टाळा; दुपारी खेळण्यास सोडा.',
    personaTip_workers: 'दर तासाला १० मिनिटे सावलीत विश्रांती घ्या, शक्य असल्यास धुळीच्या जागी पाणी शिंपडा आणि बांधकाम/रस्त्याजवळ N95 मास्क वापरा.',

    // Breath Route Advisor
    routeTitle: 'सुरक्षित प्रवास मार्ग ("Breath Route") सल्लागार',
    routeSubtitle: 'निघण्यापूर्वी हायवे/MIDC रस्ता आणि पर्यायी हिरव्या बायपास रस्त्याची तुलना करा.',
    startPoint: 'सुरुवातीचे ठिकाण',
    destination: 'कोठे जायचे आहे?',
    swapRoutes: 'अदलाबदल',
    travelMode: 'प्रवासाचे साधन',
    mode_scooter: 'दुचाकी / स्कूटर',
    mode_walk: 'चालत / जॉगिंग',
    mode_car: 'कार / बंद बस',
    departureTime: 'निघण्याची वेळ',
    leaveNow: 'आत्ता निघा',
    delay2h: '२ तास उशिरा निघा',
    routeALabel: 'मार्ग अ: हायवे / मुख्य MIDC रस्ता',
    routeBLabel: 'मार्ग ब: हिरवा / अंतर्गत बायपास रस्ता',
    exposureSaved: '{pct}% कमी धूळ व धूर श्वासात',
    maskNeeded: 'मास्क सल्ला',
    mask_none: 'मास्क ऐच्छिक (स्वच्छ कापड पुरेसे)',
    mask_cloth: '३-लेअर किंवा स्वच्छ सुती मास्क',
    mask_n95: 'N95 / KN95 मास्क वापरणे अत्यंत गरजेचे',
    routeSameWarn: 'सुरुवात आणि अंतिम ठिकाण एकच आहे — स्थानिक परिसराचा अंदाज दाखवत आहे.',
    delayBonusText: '२ तास थांबल्यास वारा व वाहतुकीमुळे धुळीचा त्रास {delta}% ने बदलतो.',

    // Home Ventilation
    homeTitle: 'विनाखर्च घर हवा व खिडक्या सल्लागार',
    homeSubtitle: 'महागड्या एअर प्युरिफायरशिवाय घरातील हवा स्वच्छ ठेवण्याचे सोपे उपाय.',
    winStatus_close: 'रस्त्याकडील खिडक्या आत्ता बंद ठेवा',
    winStatus_open: 'क्रॉस-व्हेंटिलेशनसाठी खिडक्या आत्ता उघडा',
    winStatus_back: 'फक्त मागच्या / अंगणाकडील खिडक्या थोडा वेळ उघडा',
    winDesc_close: 'बाहेर रस्त्याची धूळ (PM10) किंवा साचलेला धूर जास्त आहे. दुपारी वारा सुटल्यावर खिडक्या उघडा.',
    winDesc_open: 'बाहेरील हवा सध्या स्वच्छ आणि खेळती आहे! स्वयंपाकाचा धूर बाहेर जाण्यासाठी समोरासमोरच्या खिडक्या २०–३० मिनिटे उघडा.',
    winDesc_back: 'मुख्य रस्त्याकडे धूळ जास्त आहे, त्यामुळे पुढील जाळ्या बंद ठेवा. शुद्ध हवेसाठी मागच्या बाजूच्या खिडक्या थोडा वेळ उघडा.',
    homeTipsTitle: 'विनाखर्च घरगुती उपाय सूची',

    // Community Spotter
    spotterTitle: 'परिसरातील धूर, कचरा जाळणे व धूळ नोंदणी',
    spotterSubtitle: '१० सेकंदांत तक्रार नोंदवा — शेजाऱ्यांना धूर आणि धुळीपासून सावध करा.',
    reportBtn: '+ धूर / धूळ नोंदवा',
    clusterAlertTitle: 'विभाग इशारा: {area} जवळ {count} सक्रिय तक्रारी!',
    clusterAlertBody: 'अनेक नागरिकांनी या भागात धूर किंवा जास्त धुळीची पुष्टी केली आहे. रस्त्याकडील खिडक्या बंद ठेवा आणि बाहेर मास्क वापरा.',
    confirmBtn: 'अजूनही सुरू आहे',
    confirmedBtn: 'पुष्टी केली',
    cat_burning: 'उघड्यावर कचरा जाळणे',
    cat_dust: 'रस्ता / बांधकाम धूळ',
    cat_factory: 'कारखाना / MIDC धूर',
    cat_traffic: 'डिझेल वाहनांचा धूर',
    modalTitle: 'धूर किंवा धूळ नोंदवा (१० सेकंद)',
    modalCategory: '१. नेमके काय होत आहे?',
    modalLandmark: '२. जवळची खूण (ऐच्छिक)',
    modalLandmarkPlaceholder: 'उदा. वराळे फाटा, तळेगाव MIDC गेटजवळ...',
    modalSubmit: 'माहिती प्रसारित करा',
    modalCancel: 'रद्द करा',
    justNow: 'आत्ताच',
    minsAgo: '{m} मिनिटांपूर्वी',
    hrsAgo: '{h} तासांपूर्वी',
    kmAway: '{km} किमी अंतरावर',

    // Explainer & Chart
    explainerTitle: 'आज हवा अशी का आहे?',
    explainerSubtitle: 'सोप्या भाषेत हवामान व प्रदूषणाचे कारण + २४ तास / ७ दिवसांचा आलेख.',
    tab24h: '२४ तासांचा अंदाज',
    tab7d: '७ दिवसांचा कल',
    pollutant_pm25: 'PM2.5 (सूक्ष्म धूर)',
    pollutant_pm10: 'PM10 (रस्त्याची धूळ)',
    pollutant_no2: 'NO₂ (डिझेल धूर)',
    sourceBadge: 'मुख्य स्थानिक कारण',

    // Emergency & Care Drawer
    careTitle: 'तातडीची मदत व जवळचे आरोग्य केंद्र',
    careSubtitle: 'N95 मास्क व इनहेलर असलेली औषध दुकाने, आरोग्य केंद्रे आणि हेल्पलाइन.',
    openCareBtn: 'आरोग्य केंद्रे व हेल्पलाइन',
    closeBtn: 'बंद करा',
    directionsBtn: 'नकाशा (Directions)',
    callBtn: 'कॉल करा',
    pharmaciesTitle: 'मेडिकल स्टोअर्स (N95 मास्क व इनहेलर)',
    clinicsTitle: 'प्राथमिक आरोग्य केंद्रे व रुग्णालये',
    helplinesTitle: 'तातडीचे व प्रदूषण हेल्पलाइन नंबर',

    // Footer
    footerNote: 'AirAware नागरी PWA · Open-Meteo थेट हवा माहिती व ऑफलाइन सुरक्षित साठवणूक.',
  }
};

/**
 * Translate helper with `{token}` interpolation.
 */
export function t(lang, key, params = {}) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

/**
 * Formats a clean bilingual WhatsApp alert string ready for https://wa.me/?text=...
 */
export function buildWhatsAppMessage({ lang, locationName, aqi, bandLabel, cigs6h, safeWindowText, maskLabel }) {
  if (lang === 'mr') {
    return [
      `🌬️ *AirAware हवा गुणवत्ता इशारा — ${locationName}*`,
      `• सध्याचा AQI: *${aqi}* (${bandLabel})`,
      `• ६ तास बाहेरील हवेचा भार: ≈ *${cigs6h} सिगारेट*`,
      `• आज बाहेर जाण्याची सुरक्षित वेळ: *${safeWindowText}*`,
      `• सल्ला: ${maskLabel}`,
      ``,
      `तपशील पहा व आपल्या परिसरातील धूर नोंदवा: AirAware PWA`
    ].join('\n');
  }
  return [
    `🌬️ *AirAware Local Air Alert — ${locationName}*`,
    `• Current AQI: *${aqi}* (${bandLabel})`,
    `• 6-hr Outdoor Lung Load: ≈ *${cigs6h} cigarettes*`,
    `• Best Safe Window Today: *${safeWindowText}*`,
    `• Action: ${maskLabel}`,
    ``,
    `Check hourly forecast & report local smoke on AirAware.`
  ].join('\n');
}
