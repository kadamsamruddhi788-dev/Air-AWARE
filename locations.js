/**
 * Preset Local Corridors, Landmarks, Route Nodes, Seeded Community Reports,
 * and Local Health/Pharmacy Care Directory for Maval, Chakan & Pune.
 */

export const PRESET_LOCATIONS = {
  varale: {
    id: 'varale',
    lat: 18.7606,
    lon: 73.7042,
    name: { en: 'Varale (Talegaon-Chakan Rd)', mr: 'वराळे (तळेगाव-चाकण रोड)' },
    shortName: { en: 'Varale', mr: 'वराळे' },
    corridorType: 'semi-urban-industrial',
    // Baseline realistic December profile used only if live API + cache are both unavailable
    baseline: { pm25: 58, pm10: 124, no2: 34, windSpeed: 6.2, windDir: 295, humidity: 58, temp: 24 },
  },
  talegaon: {
    id: 'talegaon',
    lat: 18.7376,
    lon: 73.6754,
    name: { en: 'Talegaon Dabhade & MIDC', mr: 'तळेगाव दाभाडे व MIDC' },
    shortName: { en: 'Talegaon MIDC', mr: 'तळेगाव MIDC' },
    corridorType: 'highway-midc',
    baseline: { pm25: 64, pm10: 138, no2: 41, windSpeed: 5.4, windDir: 280, humidity: 61, temp: 23 },
  },
  chakan: {
    id: 'chakan',
    lat: 18.7601,
    lon: 73.8636,
    name: { en: 'Chakan Industrial Belt (MIDC)', mr: 'चाकण औद्योगिक पट्टा (MIDC)' },
    shortName: { en: 'Chakan Industrial Belt', mr: 'चाकण MIDC' },
    corridorType: 'heavy-industrial',
    baseline: { pm25: 78, pm10: 162, no2: 52, windSpeed: 4.8, windDir: 305, humidity: 55, temp: 25 },
  },
  pune: {
    id: 'pune',
    lat: 18.5308,
    lon: 73.8475,
    name: { en: 'Pune Shivajinagar (Central)', mr: 'पुणे शिवाजीनगर (मध्यवर्ती)' },
    shortName: { en: 'Pune Shivajinagar', mr: 'पुणे शिवाजीनगर' },
    corridorType: 'urban-traffic',
    baseline: { pm25: 52, pm10: 108, no2: 48, windSpeed: 7.5, windDir: 270, humidity: 54, temp: 25 },
  },
};

/**
 * Local commute landmarks for Breath Route Advisor.
 * Route A models high-traffic NH-48 / Talegaon-Chakan MIDC freight corridors.
 * Route B models calmer Indrayani riverbank / village bypass lanes.
 */
export const ROUTE_NODES = [
  { id: 'varale_phata', name: { en: 'Varale Phata / MIDC Gate', mr: 'वराळे फाटा / MIDC गेट' }, dustFactor: 1.25 },
  { id: 'talegaon_stn', name: { en: 'Talegaon Railway Station', mr: 'तळेगाव रेल्वे स्टेशन' }, dustFactor: 1.05 },
  { id: 'talegaon_midc', name: { en: 'Talegaon MIDC Floriculture Park', mr: 'तळेगाव MIDC फ्लोरिकल्चर पार्क' }, dustFactor: 1.18 },
  { id: 'chakan_chowk', name: { en: 'Chakan Talegaon Chowk (NH-60)', mr: 'चाकण तळेगाव चौक (NH-60)' }, dustFactor: 1.42 },
  { id: 'chakan_phase2', name: { en: 'Chakan MIDC Phase II', mr: 'चाकण MIDC फेज २' }, dustFactor: 1.38 },
  { id: 'dehu_road', name: { en: 'Dehu Road / Old Mumbai-Pune Hwy', mr: 'देहू रोड / जुना मुंबई-पुणे हायवे' }, dustFactor: 1.30 },
  { id: 'shivajinagar', name: { en: 'Pune Shivajinagar Bus Stand', mr: 'पुणे शिवाजीनगर बस स्थानक' }, dustFactor: 1.22 },
];

export const ROUTE_PAIR_PROFILES = {
  // Specific corridor metadata for realistic local street names
  'varale_phata->chakan_chowk': {
    routeA: { en: 'Via Talegaon–Chakan State Hwy (Heavy Trucks)', mr: 'तळेगाव–चाकण मुख्य हायवे (जड वाहतूक)' },
    routeB: { en: 'Via Indrayani Bank / Vasuli-Khalumbre Bypass', mr: 'इंद्रायणी काठ / वासुली-खालुंब्रे अंतर्गत रस्ता' },
    kmA: 17.5,
    kmB: 19.2,
    factorA: 1.42,
    factorB: 0.72,
  },
  'varale_phata->talegaon_stn': {
    routeA: { en: 'Via Varale–MIDC Main Road (Construction Dust)', mr: 'वराळे–MIDC मुख्य रस्ता (बांधकाम धूळ)' },
    routeB: { en: 'Via Ambi / Somatane Internal Green Lane', mr: 'आंबी / सोमाटणे अंतर्गत हिरवा मार्ग' },
    kmA: 5.4,
    kmB: 6.3,
    factorA: 1.32,
    factorB: 0.68,
  },
  'talegaon_stn->chakan_phase2': {
    routeA: { en: 'Via NH-548D Industrial Freight Corridor', mr: 'NH-548D औद्योगिक मालवाहतूक रस्ता' },
    routeB: { en: 'Via Navlakh Umbre–Badhalwadi Gramin Road', mr: 'नवलाख उंब्रे–बधलवाडी ग्रामीण रस्ता' },
    kmA: 20.1,
    kmB: 22.0,
    factorA: 1.45,
    factorB: 0.74,
  },
  'dehu_road->shivajinagar': {
    routeA: { en: 'Via Old Mumbai–Pune Hwy (Kasarwadi–Dapodi)', mr: 'जुना मुंबई–पुणे हायवे (कासारवाडी–दापोडी)' },
    routeB: { en: 'Via Pimple Saudagar–Aundh Riverfront Link', mr: 'पिंपळे सौदागर–औंध नदीकाठ रस्ता' },
    kmA: 21.5,
    kmB: 23.0,
    factorA: 1.35,
    factorB: 0.78,
  },
};

/**
 * Seeded local community reports (pre-populated baseline so residents see live neighborhood context
 * immediately and experience automatic 3+ cluster alerts when adding a report).
 */
export function getSeededCommunityReports() {
  const now = Date.now();
  return [
    {
      id: 'seed-1',
      areaId: 'varale',
      category: 'dust',
      landmark: { en: 'Near Varale Phata gravel crusher & road widening', mr: 'वराळे फाटा खडी क्रशर व रस्ता कामाजवळ' },
      distanceKm: 0.6,
      createdAt: now - 18 * 60 * 1000,
      confirmations: 4,
      isSeed: true,
    },
    {
      id: 'seed-2',
      areaId: 'varale',
      category: 'burning',
      landmark: { en: 'Dry roadside waste burning near Ambi Nalla', mr: 'आंबी नाल्याजवळ रस्त्याकडेला कचरा जाळणे' },
      distanceKm: 1.1,
      createdAt: now - 42 * 60 * 1000,
      confirmations: 2,
      isSeed: true,
    },
    {
      id: 'seed-3',
      areaId: 'chakan',
      category: 'factory',
      landmark: { en: 'Thick dark smoke plume near Chakan MIDC Phase 2', mr: 'चाकण MIDC फेज २ जवळ दाट काळा धूर' },
      distanceKm: 0.8,
      createdAt: now - 25 * 60 * 1000,
      confirmations: 6,
      isSeed: true,
    },
    {
      id: 'seed-4',
      areaId: 'chakan',
      category: 'traffic',
      landmark: { en: 'Diesel truck jam at Talegaon Chowk, Chakan', mr: 'चाकण तळेगाव चौकात डिझेल ट्रकची वाहतूक कोंडी' },
      distanceKm: 1.4,
      createdAt: now - 55 * 60 * 1000,
      confirmations: 5,
      isSeed: true,
    },
    {
      id: 'seed-5',
      areaId: 'talegaon',
      category: 'dust',
      landmark: { en: 'Heavy quarry dust near Talegaon MIDC Cross', mr: 'तळेगाव MIDC चौकाजवळ जास्त धूळ' },
      distanceKm: 0.7,
      createdAt: now - 31 * 60 * 1000,
      confirmations: 3,
      isSeed: true,
    },
    {
      id: 'seed-6',
      areaId: 'pune',
      category: 'traffic',
      landmark: { en: 'Slow bus & auto exhaust near Sancheti Chowk', mr: 'संजती/संचेती चौकाजवळ बस व रिक्षांचा धूर' },
      distanceKm: 0.9,
      createdAt: now - 22 * 60 * 1000,
      confirmations: 4,
      isSeed: true,
    },
  ];
}

/**
 * Nearby Pharmacies (N95 Masks & Inhalers), PHCs/Hospitals, and Helplines per corridor.
 */
export const CARE_DIRECTORY = {
  varale: {
    pharmacies: [
      { name: 'Wellness Forever / Varale Medical & General', note: { en: 'N95 masks, nebulizer & inhalers', mr: 'N95 मास्क, नेब्युलायझर व इनहेलर' }, query: 'Medical store near Varale Talegaon Dabhade Maharashtra' },
      { name: 'Jan Aushadhi Kendra Talegaon Station Rd', note: { en: 'Affordable N95 masks & asthma inhalers', mr: 'स्वस्त दरात N95 मास्क व अस्थमा इनहेलर' }, query: 'Jan Aushadhi Kendra Talegaon Dabhade Maharashtra' },
    ],
    clinics: [
      { name: 'Primary Health Centre (PHC) Talegaon / Varale', note: { en: 'Govt primary respiratory care & oxygen', mr: 'शासकीय प्राथमिक श्वसन उपचार व ऑक्सिजन' }, query: 'Primary Health Center Talegaon Dabhade Maharashtra' },
      { name: 'MIMER Medical College & Bhausaheb Sardesai Hospital', note: { en: '24×7 emergency pulmonary & pediatric care', mr: '२४×७ तातडीचे फुफ्फुस व बालरोग उपचार' }, query: 'MIMER Medical College Hospital Talegaon Dabhade' },
    ],
  },
  talegaon: {
    pharmacies: [
      { name: 'Apollo Pharmacy / Station Road Chemists', note: { en: 'N95 masks, steam inhalers & bronchodilators', mr: 'N95 मास्क, स्टीम इनहेलर व औषधे' }, query: 'Pharmacy Talegaon Dabhade Station Road Maharashtra' },
      { name: 'Pradhan Mantri Jan Aushadhi Kendra', note: { en: 'Low-cost respiratory medicines', mr: 'परवडणारी श्वसन विकार औषधे' }, query: 'Jan Aushadhi Kendra Talegaon Dabhade' },
    ],
    clinics: [
      { name: 'Talegaon General Hospital (Harneshwar)', note: { en: 'Emergency & OPD respiratory clinic', mr: 'तातडीची सेवा व ओपीडी विभाग' }, query: 'Talegaon General Hospital Talegaon Dabhade' },
      { name: 'MIMER Hospital Talegaon', note: { en: '24×7 casualty & pulmonology', mr: '२४ तास अपघात व छाती रोग विभाग' }, query: 'MIMER Hospital Talegaon Dabhade' },
    ],
  },
  chakan: {
    pharmacies: [
      { name: 'Chakan Chowk 24-Hr Chemists & Surgicals', note: { en: 'Industrial N95 / KN95 masks & inhalers', mr: 'औद्योगिक N95 मास्क व इनहेलर उपलब्ध' }, query: '24 hour medical store Chakan Pune Maharashtra' },
      { name: 'MIDC Phase II Medical Stores', note: { en: 'Dust masks, eye drops & ORS', mr: 'धूळ प्रतिबंधक मास्क, आय ड्रॉप्स व ओआरएस' }, query: 'Pharmacy Chakan MIDC Phase 2 Maharashtra' },
    ],
    clinics: [
      { name: 'Rural Hospital (Gramin Rugnalaya) Chakan', note: { en: 'Govt 24×7 emergency & PHC services', mr: 'शासकीय ग्रामीण रुग्णालय २४ तास सेवा' }, query: 'Rural Hospital Chakan Pune Maharashtra' },
      { name: 'Unicare / Lifeline Multispeciality Chakan', note: { en: 'Respiratory & industrial emergency care', mr: 'श्वसन व औद्योगिक तातडीचे उपचार' }, query: 'Multispeciality Hospital Chakan Maharashtra' },
    ],
  },
  pune: {
    pharmacies: [
      { name: 'Wellness Forever 24×7 Shivajinagar / FC Rd', note: { en: 'N95 masks, spacers & inhalers', mr: 'N95 मास्क, स्पेसर व इनहेलर २४ तास' }, query: 'Wellness Forever Shivajinagar Pune' },
      { name: 'Sasoon Road Jan Aushadhi Kendra', note: { en: 'Generic asthma & COPD medicines', mr: 'जेनेरिक दमा व श्वसन औषधे' }, query: 'Jan Aushadhi Kendra Sassoon Road Pune' },
    ],
    clinics: [
      { name: 'Sassoon General Hospital (Govt)', note: { en: '24×7 emergency & chest medicine dept', mr: '२४ तास शासकीय श्वसन व अपघात विभाग' }, query: 'Sassoon General Hospital Pune' },
      { name: 'PMC Kamala Nehru Hospital', note: { en: 'PMC civic hospital & respiratory OPD', mr: 'पुणे मनपा कमला नेहरू रुग्णालय' }, query: 'Kamala Nehru Hospital Pune' },
    ],
  },
};

export const HELPLINES = [
  { name: { en: 'Maharashtra Emergency Ambulance', mr: 'महाराष्ट्र तातडीची रुग्णवाहिका' }, number: '108', tel: '108' },
  { name: { en: 'National Unified Emergency', mr: 'राष्ट्रीय आपत्कालीन क्रमांक' }, number: '112', tel: '112' },
  { name: { en: 'MPCB Pollution Complaint (Pune Region)', mr: 'महाराष्ट्र प्रदूषण नियंत्रण मंडळ (पुणे)' }, number: '020-25811627', tel: '+912025811627' },
  { name: { en: 'PMRDA / Pune Civic Helpline', mr: 'PMRDA / पुणे नागरी मदत क्रमांक' }, number: '1800-103-0222', tel: '18001030222' },
];
