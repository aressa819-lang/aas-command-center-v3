import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';
import { isStationMatch } from '@/lib/utils';

/**
 * GET /api/admin-edit
 * Replaces: getAvailableEditList(station, tanggal, role) + getEditDataByIdRef(idRef, role) from Code.gs
 * 
 * Query: ?station=CGK&tanggal=2026-06-09  → list mode
 * Query: ?idRef=ID-xxx                    → detail mode
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !['DEPUTY', 'ADMIN'].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak! Fitur ini khusus Deputy.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const idRef = searchParams.get('idRef');

    const supabase = createClient();

    if (idRef) {
      // Detail mode: getEditDataByIdRef
      const { data: records } = await supabase
        .from('duty_records')
        .select('*')
        .eq('id_ref', idRef)
        .eq('source_role', 'DEPUTY')
        .eq('is_deputy_post', false);

      return NextResponse.json({
        success: true,
        data: records || [],
      });
    } else {
      // List mode: getAvailableEditList
      const station = searchParams.get('station') || user.station;
      const tanggal = searchParams.get('tanggal');

      if (!tanggal) {
        return NextResponse.json(
          { success: false, message: 'Parameter tanggal wajib diisi.' },
          { status: 400 }
        );
      }

      const { data: records } = await supabase
        .from('duty_records')
        .select('id_ref, tanggal, shift, station, user_id, status')
        .eq('tanggal', tanggal)
        .eq('source_role', 'DEPUTY')
        .eq('is_deputy_post', false)
        .in('status', ['PRE', 'POST', 'PROSES']);

      if (!records) {
        return NextResponse.json({ success: true, data: [] });
      }

      type EditEntry = { idRef: string; label: string; shift: string; status: string };
      const editMap: Record<string, EditEntry> = {};

      for (const row of records) {
        if (!isStationMatch(row.station, station)) continue;
        if (!editMap[row.id_ref]) {
          editMap[row.id_ref] = {
            idRef: row.id_ref,
            label: `${row.status} / ${row.user_id} / ${row.station} / ${row.tanggal} (Shift: ${row.shift})`,
            shift: row.shift,
            status: row.status,
          };
        }
      }

      return NextResponse.json({
        success: true,
        data: Object.values(editMap),
      });
    }
  } catch (err) {
    console.error('Admin edit error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data edit.' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin-edit
 * Replaces: updateAdminEditData(payload) from Code.gs
 * 
 * Body: { results: [{ idRef, divisi, point, target?, real?, rca?, cap? }] }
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
    const { results } = body;

    if (!results || !Array.isArray(results)) {
      return NextResponse.json(
        { success: false, message: 'Data tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    let updatedCount = 0;

    for (const res of results) {
      const updateData: Record<string, unknown> = {};
      if (res.target !== undefined && res.target !== '') updateData.target = Number(res.target);
      if (res.real !== undefined) updateData.real_value = Number(res.real) || 0;
      if (res.rca !== undefined) updateData.rca = res.rca;
      if (res.cap !== undefined) updateData.cap = res.cap;

      if (Object.keys(updateData).length > 0) {
        const { error } = await supabase
          .from('duty_records')
          .update(updateData)
          .eq('id_ref', res.idRef)
          .eq('divisi', res.divisi)
          .eq('control_point', res.point)
          .eq('source_role', 'DEPUTY');

        if (!error) updatedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Data Berhasil Diupdate! (${updatedCount} baris terupdate)`,
    });
  } catch (err) {
    console.error('Admin edit update error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengupdate data.' },
      { status: 500 }
    );
  }
}
