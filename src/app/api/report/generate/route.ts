import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';
import { getSourceRole } from '@/lib/constants';
import { isStationMatch } from '@/lib/utils';

/**
 * POST /api/report/generate
 * Replaces: generateReport(station, tanggal, shift, controlPoints, nama, id, role) from Code.gs
 * 
 * Instead of writing to a Google Sheet, this returns structured JSON data
 * that the frontend renders and exports to Excel/PDF client-side.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { station, tanggal, shift, controlPoints, nama, id, role } = body;

    if (!station || !tanggal || !shift) {
      return NextResponse.json(
        { success: false, message: 'Station, Tanggal, dan Shift wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const sourceRole = getSourceRole(role || user.role);

    // Get records
    const { data: records } = await supabase
      .from('duty_records')
      .select('*')
      .eq('tanggal', tanggal)
      .eq('shift', shift)
      .eq('source_role', sourceRole)
      .eq('is_deputy_post', false);

    if (!records || records.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Data tidak ditemukan!' },
        { status: 404 }
      );
    }

    // Filter by station
    const filteredRecords = records.filter(r => isStationMatch(r.station, station));

    if (filteredRecords.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Data tidak ditemukan untuk station ini!' },
        { status: 404 }
      );
    }

    // Merge control points
    type CP = { div: string; point: string; sat: string };
    const finalControlPoints: CP[] = (controlPoints || []).map((cp: CP) => ({
      div: cp.div,
      point: cp.point,
      sat: cp.sat,
    }));

    const seenKeys = new Set(
      finalControlPoints.map((cp: CP) => `${cp.div.toUpperCase()}_${cp.point.toUpperCase()}`)
    );

    for (const row of filteredRecords) {
      const key = `${row.divisi.toUpperCase()}_${row.control_point.toUpperCase()}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        finalControlPoints.push({
          div: row.divisi,
          point: row.control_point,
          sat: row.satuan || 'Poin',
        });
      }
    }

    // Build report data
    const isLeaderKK = sourceRole === 'LEADER' || sourceRole === 'KOORDINATOR';
    const reportRows = finalControlPoints.map((cp: CP, index: number) => {
      const dbRow = filteredRecords.find(
        r => r.divisi === cp.div && r.control_point === cp.point
      );

      const target = dbRow ? Number(dbRow.target) || 0 : 0;

      if (isLeaderKK) {
        return {
          no: index + 1,
          divisi: cp.div,
          controlPoint: cp.point,
          target,
          satuan: cp.sat,
          real: '',
          gap: '',
          rca: '',
          cap: '',
        };
      }

      const real = dbRow ? Number(dbRow.real_value) || 0 : 0;
      const rca = dbRow ? dbRow.rca || '' : '';
      const cap = dbRow ? dbRow.cap || '' : '';
      const isNoTarget = cp.div === 'GENERAL' || cp.div === 'PRODUKSI';
      const gap = !isNoTarget && target > 0 && real < target ? target - real : '';

      return {
        no: index + 1,
        divisi: cp.div,
        controlPoint: cp.point,
        target,
        satuan: cp.sat,
        real: isNoTarget ? '' : real,
        gap,
        rca: isNoTarget ? '' : rca,
        cap: isNoTarget ? '' : cap,
      };
    });

    return NextResponse.json({
      success: true,
      data: reportRows,
      meta: {
        tanggal,
        nama: nama || user.nama,
        id: id || user.id,
        role: role || user.role,
        station,
        shift,
        isLeaderKK,
      },
    });
  } catch (err) {
    console.error('Generate report error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal generate report.' },
      { status: 500 }
    );
  }
}
