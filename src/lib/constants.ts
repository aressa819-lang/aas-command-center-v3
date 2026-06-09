// ============================================
// AAS Command Center — Constants
// ============================================

export const APP_NAME = 'AAS Command Center';
export const APP_VERSION = '3.0';

// Roles
export const ROLES = ['STAFF', 'LEADER', 'KOORDINATOR', 'DEPUTY', 'ADMIN'] as const;

// Management roles (can access Pre/Post Duty portal)
export const MANAGEMENT_ROLES = ['LEADER', 'KOORDINATOR', 'DEPUTY', 'ADMIN'] as const;

// Areas
export const AREAS = [
  'A/C HANDLING',
  'PAX HANDLING',
  'BAGGAGE HANDLING',
  'GSE',
  'AVSEC',
  'AIEC',
  'CATERING',
  'ALL',
] as const;

// Airlines
export const AIRLINES = ['JT', 'ID', 'IW', 'IU'] as const;

// Hours for dropdown (00:00 - 23:00)
export const HOURS = Array.from({ length: 24 }, (_, i) => {
  const hr = i.toString().padStart(2, '0');
  return `${hr}:00`;
});

// Status values
export const DUTY_STATUSES = ['PRE', 'PROSES', 'POST'] as const;
export const CHECKLIST_STATUSES = ['PRE', 'POST'] as const;

// Equipment keys
export const EQUIPMENT_KEYS = [
  'gerobak',
  'cbl',
  'accar',
  'gtc',
  'gpu',
  'fullgse',
  'neoplane',
  'chock',
] as const;

export const EQUIPMENT_LABELS: Record<string, string> = {
  gerobak: 'Gerobak',
  cbl: 'CBL',
  accar: 'AC Car',
  gtc: 'GTC',
  gpu: 'GPU',
  fullgse: 'Full GSE',
  neoplane: 'Neoplane',
  chock: 'Wheelchock & Safety Cone',
};

// Komponen SDM keys
export const KOMPONEN_KEYS = [
  'lm',
  'avsec',
  'aiec',
  'porter',
  'tehnik',
  'gse',
  'catering',
] as const;

export const KOMPONEN_LABELS: Record<string, string> = {
  lm: 'Load Master',
  avsec: 'Avsec',
  aiec: 'AIEC',
  porter: 'Porter',
  tehnik: 'Tehnik',
  gse: 'GSE',
  catering: 'Catering',
};

// Briefing checklist items
export const BRIEFING_ITEMS = [
  'Load Factor',
  'Job Assignment',
  'Ramp Awareness',
  'KPI Reminder',
  'Post Briefing',
  'Berdoa / Safety Vest',
  'FOD',
] as const;

// Portals
export const PORTALS = {
  PREPOST: {
    key: 'PREPOST',
    label: 'Pre & Post Duty',
    description: 'Portal Management untuk set target dan laporan pencapaian',
    icon: 'ClipboardList',
    href: '/login?portal=PREPOST',
  },
  STAFF: {
    key: 'STAFF',
    label: 'Staff Checklist',
    description: 'Portal Staff untuk checklist per penerbangan',
    icon: 'Users',
    href: '/staff',
  },
  DASHBOARD: {
    key: 'DASHBOARD',
    label: 'Management Dashboard',
    description: 'Visualisasi matriks target vs realisasi',
    icon: 'BarChart3',
    href: '/login?portal=DASHBOARD',
  },
} as const;

// Staff sub-portals
export const STAFF_PORTALS = {
  AC_HANDLING: {
    key: 'AC_HANDLING',
    label: 'A/C Handling',
    description: 'Checklist penanganan pesawat per penerbangan',
    icon: 'Plane',
    href: '/staff/ac-handling',
  },
  PASSASI: {
    key: 'PASSASI',
    label: 'Passasi Control',
    description: 'Laporan penumpang dan bagasi per penerbangan',
    icon: 'UserCheck',
    href: '/staff/passasi',
  },
  BAGGAGE: {
    key: 'BAGGAGE',
    label: 'Baggage Handling',
    description: 'Laporan penanganan bagasi keberangkatan',
    icon: 'Luggage',
    href: '/staff/baggage',
  },
} as const;

// Control Points Data based on image provided
export const CONTROL_POINTS_DEPUTY = [
  { div: 'PRODUKSI', point: 'PRODUKSI ARRIVAL', satuan: 'Flight' },
  { div: 'PRODUKSI', point: 'PAX DEPARTURE', satuan: 'Pax' },
  { div: 'PRODUKSI', point: 'PAX ARRIVAL', satuan: 'Pax' },
  { div: 'PRODUKSI', point: 'LOAD FACTOR', satuan: '%' },
  { div: 'PAX HANDLING', point: 'MANPOWER PAX HANDLING', satuan: 'Staff' },
  { div: 'PAX HANDLING', point: 'TARGET BOOK CABIN', satuan: 'Pax' },
  { div: 'PAX HANDLING', point: 'TARGET SPEED CHECKIN', satuan: 'Detik' },
  { div: 'PAX HANDLING', point: 'TARGET PROFILING PAX & BAGGAGE', satuan: 'Pax' },
  { div: 'PAX HANDLING', point: 'ABILITY', satuan: 'Staff' },
  { div: 'PAX HANDLING', point: 'TARGET BTU', satuan: 'Koli' },
  { div: 'PAX HANDLING', point: 'LIMITED RELEASE', satuan: 'Pax' },
  { div: 'PAX HANDLING', point: 'TARGET WILMA', satuan: 'Flight' },
  { div: 'PAX HANDLING', point: 'TARGET CLOSING COUNTER', satuan: 'Flight' },
  { div: 'PAX HANDLING', point: 'TARGET BOARDING DURASI', satuan: 'Flight' },
  { div: 'PAX HANDLING', point: 'REPORT CASE AHL', satuan: 'Case' },
  { div: 'PAX HANDLING', point: 'REPORT CASE DPR', satuan: 'Case' },
  { div: 'BGE HANDLING', point: 'MANPOWER CHECKER', satuan: 'Staff' },
  { div: 'BGE HANDLING', point: 'MANPOWER PORTER', satuan: 'Staff' },
  { div: 'BGE HANDLING', point: 'REKONSILE', satuan: 'Flight' },
  { div: 'BGE HANDLING', point: 'DELIVERY BGE ARR', satuan: 'Flight' }
];

// Session cookie name
export const SESSION_COOKIE_NAME = 'aas-session';
export const SESSION_EXPIRY_HOURS = 12;

// Source role mapping (untuk menentukan sheet target di DB)
export function getSourceRole(role: string): 'DEPUTY' | 'LEADER' | 'KOORDINATOR' {
  if (role === 'DEPUTY' || role === 'ADMIN') return 'DEPUTY';
  if (role === 'KOORDINATOR') return 'KOORDINATOR';
  return 'LEADER';
}
