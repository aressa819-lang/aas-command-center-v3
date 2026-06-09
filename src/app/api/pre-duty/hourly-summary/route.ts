import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';
import { parseJamTarget, isStationMatch } from '@/lib/utils';

/**
 * GET /api/pre-duty/hourly-summary
 * Replaces: getDeputyHourlyTargetSummary(station, tanggal) from Code.gs
 * 
 * Query: ?station=CGK&tanggal=2026-06-09
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const station = searchParams.get('station') || user.station;
    const tanggal = searchParams.get('tanggal');

    if (!tanggal) {
      return NextResponse.json(
        { success: false, message: 'Parameter tanggal wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Get Deputy data for this date
    const { data: deputyData } = await supabase
      .from('duty_records')
      .select('*')
      .eq('tanggal', tanggal)
      .eq('source_role', 'DEPUTY')
      .eq('is_deputy_post', false)
      .in('status', ['PRE', 'POST']);

    // Build hourly map
    type CpEntry = { div: string; point: string; sat: string; target: number; idRefs: string[] };
    const hourMap: Record<string, Record<string, CpEntry>> = {};
    const allIdRefs: string[] = [];

    if (deputyData) {
      for (const row of deputyData) {
        if (!isStationMatch(row.station, station)) continue;

        const rowJam = parseJamTarget(row.jam_target || '') || '(Tanpa Jam)';
        const cpKey = `${row.divisi}_${row.control_point}`;

        if (!hourMap[rowJam]) hourMap[rowJam] = {};
        if (!hourMap[rowJam][cpKey]) {
          hourMap[rowJam][cpKey] = {
            div: row.divisi,
            point: row.control_point,
            sat: row.satuan,
            target: 0,
            idRefs: [],
          };
        }
        hourMap[rowJam][cpKey].target += Number(row.target) || 0;

        if (row.id_ref && !hourMap[rowJam][cpKey].idRefs.includes(row.id_ref)) {
          hourMap[rowJam][cpKey].idRefs.push(row.id_ref);
        }
        if (row.id_ref && !allIdRefs.includes(row.id_ref)) {
          allIdRefs.push(row.id_ref);
        }
      }
    }

    if (Object.keys(hourMap).length === 0) {
      return NextResponse.json({ success: true, hours: [], allIdRefs });
    }

    // Get Leader realisasi for matching hours
    const { data: leaderData } = await supabase
      .from('duty_records')
      .select('*')
      .eq('tanggal', tanggal)
      .eq('source_role', 'LEADER')
      .in('status', ['PROSES', 'POST']);

    const leaderMap: Record<string, number> = {};
    if (leaderData) {
      for (const row of leaderData) {
        if (!isStationMatch(row.station, station)) continue;
        const realVal = (row.divisi === 'PRODUKSI' || row.divisi === 'GENERAL')
          ? Number(row.target) || 0
          : Number(row.real_value) || 0;
        const lKey = `${row.shift}_${row.divisi}_${row.control_point}`;
        leaderMap[lKey] = (leaderMap[lKey] || 0) + realVal;
      }
    }

    // Build output
    const sortedJams = Object.keys(hourMap).sort();
    const hours = sortedJams.map(jam => {
      const points = Object.values(hourMap[jam]).map(cp => {
        const lKey = `${jam}_${cp.div}_${cp.point}`;
        const real = leaderMap[lKey] || 0;
        return {
          div: cp.div,
          point: cp.point,
          sat: cp.sat,
          target: cp.target,
          real,
          gap: cp.target - real,
          idRefs: cp.idRefs,
        };
      });
      points.sort((a, b) => a.div.localeCompare(b.div) || a.point.localeCompare(b.point));
      return { jam, points };
    });

    return NextResponse.json({ success: true, hours, allIdRefs });
  } catch (err) {
    console.error('Hourly summary error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil rekap per jam.' },
      { status: 500 }
    );
  }
}
