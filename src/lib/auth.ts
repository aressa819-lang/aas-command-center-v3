import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { SESSION_COOKIE_NAME } from '@/lib/constants';
import type { SessionUser } from '@/types';

/**
 * Get the currently authenticated user from the session cookie.
 * Returns null if not authenticated or session expired.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) return null;

  const supabase = createClient();

  // Look up session and join with employee data
  const { data: session, error } = await supabase
    .from('sessions')
    .select(`
      id,
      employee_id,
      token,
      expires_at,
      employees:employee_id (
        id,
        nama,
        station,
        role,
        area
      )
    `)
    .eq('token', token)
    .gt('expires_at', new Date().toISOString())
    .single();

  if (error || !session || !session.employees) return null;

  const emp = session.employees as unknown as {
    id: string;
    nama: string;
    station: string;
    role: string;
    area: string;
  };

  return {
    id: emp.id,
    nama: emp.nama,
    station: emp.station,
    role: emp.role as SessionUser['role'],
    area: emp.area,
    token: token,
  };
}

/**
 * Require authentication — returns user or throws a Response.
 * Use in API routes for protected endpoints.
 */
export async function requireAuth(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new Response(
      JSON.stringify({ success: false, message: 'Unauthorized — Silakan login terlebih dahulu.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }
  return user;
}

/**
 * Require specific roles — returns user or throws a Response.
 */
export async function requireRole(...roles: string[]): Promise<SessionUser> {
  const user = await requireAuth();
  if (!roles.includes(user.role)) {
    throw new Response(
      JSON.stringify({ success: false, message: `Akses Ditolak! Dibutuhkan role: ${roles.join(', ')}` }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }
  return user;
}
