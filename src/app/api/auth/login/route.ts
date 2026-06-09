import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { SESSION_COOKIE_NAME, SESSION_EXPIRY_HOURS, MANAGEMENT_ROLES } from '@/lib/constants';
import { generateSessionToken } from '@/lib/utils';

/**
 * POST /api/auth/login
 * Replaces: verifyUser(id, targetPortal) from Code.gs
 * 
 * Body: { id: string, pin: string, targetPortal: 'STAFF' | 'PREPOST' | 'DASHBOARD' }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, pin, targetPortal } = body;

    if (!id || !pin) {
      return NextResponse.json(
        { success: false, message: 'ID Karyawan dan PIN wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Find employee by ID
    const { data: employee, error } = await supabase
      .from('employees')
      .select('*')
      .eq('id', id.toString().trim())
      .single();

    if (error || !employee) {
      return NextResponse.json(
        { success: false, message: 'Nomor ID tidak terdaftar!' },
        { status: 401 }
      );
    }

    // Verify PIN
    if (employee.pin !== pin.toString().trim()) {
      return NextResponse.json(
        { success: false, message: 'PIN salah! Silakan coba lagi.' },
        { status: 401 }
      );
    }

    // Validate role vs portal access
    const role = employee.role.toUpperCase();

    if (targetPortal === 'STAFF' && role !== 'STAFF') {
      return NextResponse.json(
        { success: false, message: 'Akses Ditolak! Portal ini khusus untuk STAFF.' },
        { status: 403 }
      );
    }

    if (targetPortal === 'PREPOST' && role === 'STAFF') {
      return NextResponse.json(
        { success: false, message: 'Akses Ditolak! Portal ini khusus Management.' },
        { status: 403 }
      );
    }

    // Create session
    const token = generateSessionToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + SESSION_EXPIRY_HOURS);

    // Clean up expired sessions for this employee
    await supabase
      .from('sessions')
      .delete()
      .eq('employee_id', employee.id)
      .lt('expires_at', new Date().toISOString());

    // Insert new session
    await supabase.from('sessions').insert({
      employee_id: employee.id,
      token: token,
      expires_at: expiresAt.toISOString(),
    });

    // Set session cookie
    const response = NextResponse.json({
      success: true,
      message: 'Login berhasil!',
      user: {
        id: employee.id,
        nama: employee.nama,
        station: employee.station.toUpperCase(),
        role: employee.role,
        area: employee.area || 'ALL',
        token: token,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_EXPIRY_HOURS * 60 * 60,
      path: '/',
    });

    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server.' },
      { status: 500 }
    );
  }
}
