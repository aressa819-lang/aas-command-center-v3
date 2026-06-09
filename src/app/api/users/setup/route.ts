import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * POST /api/users/setup
 * Unprotected endpoint to create a user from the landing page.
 * Used for initial setup or testing convenience.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, nama, station, role, area, pin } = body;

    if (!id || !nama || !station || !role || !pin) {
      return NextResponse.json(
        { success: false, message: 'Semua field (ID, Nama, Station, Role, PIN) wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Check if ID already exists
    const { data: existing } = await supabase
      .from('employees')
      .select('id')
      .eq('id', id.toString().trim())
      .single();

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Gagal! Nomor ID ini sudah terdaftar.' },
        { status: 409 }
      );
    }

    const { error } = await supabase.from('employees').insert({
      id: id.toString().trim(),
      nama: nama.trim(),
      station: station.toUpperCase().trim(),
      role: role.toUpperCase().trim(),
      area: area || 'ALL',
      pin: pin.trim(),
    });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Karyawan berhasil dibuat! Silakan login.',
    });
  } catch (err) {
    console.error('Setup user error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal membuat user.' },
      { status: 500 }
    );
  }
}
