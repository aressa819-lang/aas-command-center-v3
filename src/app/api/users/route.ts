import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';

/**
 * GET /api/users
 * Replaces: adminGetUsers() from Code.gs
 * Returns list of all employees
 */
export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createClient();
    const { data: employees, error } = await supabase
      .from('employees')
      .select('id, nama, station, role, area, created_at')
      .order('nama', { ascending: true });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: employees || [],
    });
  } catch (err) {
    console.error('Get users error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data karyawan.' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/users
 * Replaces: adminSaveUser(user) from Code.gs (create new)
 * Body: { id, nama, station, role, area, pin? }
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !['DEPUTY', 'ADMIN'].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak! Hanya Deputy/Admin yang dapat mengelola karyawan.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, nama, station, role, area, pin } = body;

    if (!id || !nama || !station || !role) {
      return NextResponse.json(
        { success: false, message: 'ID, Nama, Station, dan Role wajib diisi.' },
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
      pin: pin || '1234',
    });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Karyawan baru berhasil ditambahkan!',
    });
  } catch (err) {
    console.error('Save user error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan data karyawan.' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users
 * Replaces: adminSaveUser(user) from Code.gs (edit existing)
 * Body: { id, nama, station, role, area }
 */
export async function PUT(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !['DEPUTY', 'ADMIN'].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak!' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, nama, station, role, area } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    const updateData: Record<string, string> = {};
    if (nama) updateData.nama = nama.trim();
    if (station) updateData.station = station.toUpperCase().trim();
    if (role) updateData.role = role.toUpperCase().trim();
    if (area !== undefined) updateData.area = area;

    const { error } = await supabase
      .from('employees')
      .update(updateData)
      .eq('id', id.toString().trim());

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Data Karyawan berhasil diperbarui!',
    });
  } catch (err) {
    console.error('Update user error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui data karyawan.' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/users
 * Replaces: adminDeleteUser(id) from Code.gs
 * Body: { id }
 */
export async function DELETE(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !['DEPUTY', 'ADMIN'].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak!' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Delete related sessions first
    await supabase.from('sessions').delete().eq('employee_id', id.toString().trim());

    const { error } = await supabase
      .from('employees')
      .delete()
      .eq('id', id.toString().trim());

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Karyawan berhasil dihapus dari sistem!',
    });
  } catch (err) {
    console.error('Delete user error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus data karyawan.' },
      { status: 500 }
    );
  }
}
