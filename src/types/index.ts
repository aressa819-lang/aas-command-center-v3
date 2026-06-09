// ============================================
// AAS Command Center — TypeScript Type Definitions
// ============================================

// ============================================
// Employee / User Types
// ============================================
export type Role = 'STAFF' | 'LEADER' | 'KOORDINATOR' | 'DEPUTY' | 'ADMIN';

export type Area =
  | 'A/C HANDLING'
  | 'PAX HANDLING'
  | 'BAGGAGE HANDLING'
  | 'GSE'
  | 'AVSEC'
  | 'AIEC'
  | 'CATERING'
  | 'ALL';

export interface Employee {
  id: string;
  nama: string;
  station: string;
  role: Role;
  area: string;
  pin?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SessionUser {
  id: string;
  nama: string;
  station: string;
  role: Role;
  area: string;
  token: string;
}

export interface LoginPayload {
  id: string;
  pin: string;
  targetPortal: 'STAFF' | 'PREPOST' | 'DASHBOARD';
}

export interface AuthResponse {
  status: boolean;
  msg?: string;
  user?: SessionUser;
}

// ============================================
// Duty Record Types
// ============================================
export interface DutyRecord {
  id?: number;
  id_ref: string;
  tanggal: string;
  shift: string;
  station: string;
  divisi: string;
  control_point: string;
  target: number;
  satuan: string;
  real_value: number;
  rca: string;
  cap: string;
  status: 'PRE' | 'PROSES' | 'POST';
  timestamp?: string;
  user_id: string;
  evidence_url: string;
  jam_target: string;
  source_role: 'DEPUTY' | 'LEADER' | 'KOORDINATOR';
  is_deputy_post: boolean;
  created_at?: string;
}

export interface DutyDataItem {
  divisi: string;
  point: string;
  target: number | string;
  satuan: string;
  real?: number | string;
  ket?: string;
  rca?: string;
  cap?: string;
  jamTarget?: string;
}

export interface PreDutyPayload {
  role: 'DEPUTY' | 'LEADER' | 'KOORDINATOR';
  tanggal: string;
  shift: string;
  station: string;
  userId: string;
  jam?: string;
  data: DutyDataItem[];
  evidenceBase64?: string;
  evidenceName?: string;
}

export interface PostDutyPayload {
  role: 'DEPUTY' | 'LEADER' | 'KOORDINATOR';
  station: string;
  userId: string;
  results: PostDutyResult[];
  evidenceBase64?: string;
  evidenceName?: string;
}

export interface PostDutyResult {
  idRef: string;
  divisi: string;
  point: string;
  target: number | string;
  satuan: string;
  real: number | string;
  rca: string;
  cap: string;
}

export interface PendingItem {
  idRef: string;
  label: string;
  shift: string;
  status?: string;
}

export interface CustomPoint {
  div: string;
  point: string;
  sat: string;
  jam?: string;
}

export interface TargetResponse {
  targetMap: Record<string, number>;
  customPoints: CustomPoint[];
  isHourlyTarget: boolean;
  hourlyTargetMap: Record<string, number>;
}

// ============================================
// Dashboard Types
// ============================================
export interface DashboardResponse {
  success: boolean;
  targetMap: Record<string, number>;
  deputyHourlyTargetMap: Record<string, number>;
  deputyRcaMap: Record<string, string>;
  deputyCapMap: Record<string, string>;
  leaderMap: Record<string, number>;
  leaderTargetMap: Record<string, number>;
  leaderTotalTargetMap: Record<string, number>;
  columns: string[];
  customPoints: CustomPoint[];
  shiftTargets: ShiftTarget[];
}

export interface ShiftTarget {
  shift: string;
  div: string;
  point: string;
  target: number;
}

export interface HourlySummaryResponse {
  success: boolean;
  hours: HourlyHour[];
  allIdRefs: string[];
}

export interface HourlyHour {
  jam: string;
  points: HourlyPoint[];
}

export interface HourlyPoint {
  div: string;
  point: string;
  sat: string;
  target: number;
  real: number;
  gap: number;
  idRefs: string[];
}

// ============================================
// Staff Checklist Types
// ============================================
export interface EquipmentData {
  gerobak: number;
  cbl: number;
  accar: number;
  gtc: number;
  gpu: number;
  fullgse: number;
  neoplane: number;
  chock: number;
}

export interface KomponenData {
  lm: number;
  avsec: number;
  aiec: number;
  porter: number;
  tehnik: number;
  gse: number;
  catering: number;
}

export interface KPIData {
  target_tat: string;
  irreg: string;
  delay_aas: string;
  closing: string;
  btu: number;
  limrel: number;
  boarding: string;
  damage: string;
  reconsil: string;
  stample: string;
}

export interface StaffPreFlightPayload {
  flightId: string;
  staffId: string;
  staffName: string;
  date: string;
  airline: string;
  flightNo: string;
  station: string;
  registrasi: string;
  statusFlight: string;
  eta: string;
  etd: string;
  equipmentRequest: EquipmentData;
  komponenRequest: KomponenData;
  preBriefing: string;
  areaTugas: string;
}

export interface StaffPostFlightPayload {
  flightId: string;
  staffId: string;
  statusFlight: string;
  sta: string;
  ata: string;
  std: string;
  atd: string;
  paxDown: number;
  paxUp: number;
  bagDown: number;
  bagUp: number;
  cargoDown: number;
  cargoUp: number;
  offload: string;
  equipmentActual: EquipmentData;
  postBriefing: string;
  kpi: KPIData;
}

export interface PendingFlight {
  flightId: string;
  date: string;
  airline: string;
  flightNo: string;
  registrasi: string;
  route: string;
  equipmentRequest: EquipmentData;
  komponenRequest: KomponenData;
}

// ============================================
// Staff Passasi Types
// ============================================
export interface PassasiPayload {
  staffId: string;
  staffName: string;
  station: string;
  date: string;
  flightId: string;
  airline: string;
  flightNo: string;
  closingBaggage: number;
  wheelchair: number;
  sepeda: number;
  surfboard: number;
  preBookMeal: number;
}

// ============================================
// Staff Baggage Types
// ============================================
export interface BaggagePayload {
  staffId: string;
  staffName: string;
  station: string;
  date: string;
  flightId: string;
  airline: string;
  flightNo: string;
  inbound: number;
  transit: number;
  closingSummary: string;
  findingsSummary: string;
}

// ============================================
// Report Types
// ============================================
export interface ReportPayload {
  station: string;
  tanggal: string;
  shift: string;
  controlPoints: CustomPoint[];
  nama: string;
  id: string;
  role: string;
}

export interface ReportResponse {
  status: boolean;
  data?: ReportRow[];
  msg?: string;
}

export interface ReportRow {
  no: number;
  divisi: string;
  controlPoint: string;
  target: number | string;
  satuan: string;
  real: number | string;
  gap: number | string;
  rca: string;
  cap: string;
}

// ============================================
// API Response Types
// ============================================
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

// ============================================
// Admin Edit Types
// ============================================
export interface AdminEditPayload {
  results: AdminEditResult[];
}

export interface AdminEditResult {
  idRef: string;
  divisi: string;
  point: string;
  target?: number | string;
  real?: number | string;
  rca?: string;
  cap?: string;
}
