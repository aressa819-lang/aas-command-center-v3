// ============================================
// AAS Command Center — Utility Functions
// ============================================

/**
 * Generate unique ID reference (replaces "ID-{timestamp}" from Code.gs)
 */
export function generateIdRef(): string {
  return `ID-${Date.now()}`;
}

/**
 * Format date to yyyy-MM-dd string
 */
export function formatDate(date: Date | string): string {
  if (typeof date === 'string') {
    // Already a string, try to normalize
    const d = new Date(date);
    if (isNaN(d.getTime())) return date.substring(0, 10);
    return d.toISOString().substring(0, 10);
  }
  return date.toISOString().substring(0, 10);
}

/**
 * Format date to display format (dd MMM yyyy)
 */
export function formatDateDisplay(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format datetime to display format
 */
export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Get today's date as yyyy-MM-dd
 */
export function getToday(): string {
  return new Date().toISOString().substring(0, 10);
}

/**
 * Generate flight ID from date, airline, flight number, and station
 * Format: {date}_{airline}{flightNo}_{station}
 */
export function generateFlightId(
  date: string,
  airline: string,
  flightNo: string,
  station: string
): string {
  return `${date}_${airline}${flightNo}_${station.toUpperCase()}`;
}

/**
 * Parse JAM_TARGET value
 * Handles formats: "JAM_07:00", "07:00", plain string
 */
export function parseJamTarget(value: string): string {
  if (!value) return '';
  const str = value.trim();
  if (str.startsWith('JAM_')) return str.substring(4);
  if (/^\d{1,2}:\d{2}$/.test(str)) {
    const parts = str.split(':');
    return parts[0].padStart(2, '0') + ':' + parts[1];
  }
  return str;
}

/**
 * Convert file to base64 string
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Get achievement color class based on target vs real
 * Green: real >= target
 * Yellow: real >= 80% of target
 * Red: real < 80% of target
 */
export function getAchievementColor(
  target: number,
  real: number
): 'cell-green' | 'cell-yellow' | 'cell-red' {
  if (target === 0) return 'cell-green';
  const ratio = real / target;
  if (ratio >= 1) return 'cell-green';
  if (ratio >= 0.8) return 'cell-yellow';
  return 'cell-red';
}

/**
 * Get status badge class
 */
export function getStatusClass(status: string): string {
  switch (status.toUpperCase()) {
    case 'PRE':
      return 'status-pre';
    case 'PROSES':
      return 'status-proses';
    case 'POST':
      return 'status-post';
    default:
      return 'status-pre';
  }
}

/**
 * Generate a random session token
 */
export function generateSessionToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 64; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

/**
 * Validate PIN format (4-6 digits)
 */
export function isValidPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

/**
 * Clean station name (uppercase, trim)
 */
export function cleanStation(station: string): string {
  return station.trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Check if station matches (handles "ALL" and partial matches)
 */
export function isStationMatch(rowStation: string, filterStation: string): boolean {
  const clean = cleanStation(filterStation);
  const rowClean = cleanStation(rowStation);
  if (clean === 'ALL') return true;
  return rowClean === clean || rowClean.startsWith(clean);
}

/**
 * Export table to Excel (client-side)
 * Creates a downloadable .xls file from HTML table
 */
export function exportTableToExcel(tableHtml: string, filename: string): void {
  const blob = new Blob([tableHtml], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
