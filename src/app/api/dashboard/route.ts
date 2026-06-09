import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';
import { parseJamTarget, isStationMatch } from '@/lib/utils';
import { HOURS } from '@/lib/constants';

/**
 * GET /api/dashboard
 * Replaces: getMatrixDashboardReport(targetDate, station, userId, userRole) from Code.gs
 * 
 * Query: ?targetDate=2026-06-09&station=CGK
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const targetDate = searchParams.get('targetDate');
    const station = searchParams.get('station') || user.station;

    if (!targetDate) {
      return NextResponse.json(
        { success: false, message: 'Parameter targetDate wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // 1. Get Deputy targets
    const { data: deputyData } = await supabase
      .from('duty_records')
      .select('*')
      .eq('tanggal', targetDate)
      .eq('source_role', 'DEPUTY')
      .eq('is_deputy_post', false);

    const targetMap: Record<string, number> = {};
    const deputyHourlyTargetMap: Record<string, number> = {};
    const customPoints: Array<{ div: string; point: string; sat: string }> = [];
    const seenPoints = new Set<string>();
    const shiftTargets: Array<{ shift: string; div: string; point: string; target: number }> = [];

    if (deputyData) {
      for (const row of deputyData) {
        if (!isStationMatch(row.station, station)) continue;

        const rowShift = parseJamTarget(row.jam_target || '') || row.shift;
        const mapKey = `${row.divisi}_${row.control_point}`;
        const targetVal = Number(row.target) || 0;

        targetMap[mapKey] = (targetMap[mapKey] || 0) + targetVal;
        deputyHourlyTargetMap[`${rowShift}_${mapKey}`] = (deputyHourlyTargetMap[`${rowShift}_${mapKey}`] || 0) + targetVal;

        shiftTargets.push({ shift: rowShift, div: row.divisi, point: row.control_point, target: targetVal });

        if (!seenPoints.has(mapKey)) {
          seenPoints.add(mapKey);
          customPoints.push({ div: row.divisi, point: row.control_point, sat: row.satuan });
        }
      }
    }

    // 2. Get Leader realisasi
    const { data: leaderData } = await supabase
      .from('duty_records')
      .select('*')
      .eq('tanggal', targetDate)
      .eq('source_role', 'LEADER')
      .in('status', ['PROSES', 'POST']);

    const leaderMap: Record<string, number> = {};
    const leaderTargetMap: Record<string, number> = {};
    const leaderTotalTargetMap: Record<string, number> = {};

    if (leaderData) {
      for (const row of leaderData) {
        if (!isStationMatch(row.station, station)) continue;

        const rowShift = row.shift;
        const mapKey = `${row.divisi}_${row.control_point}`;
        const targetVal = Number(row.target) || 0;

        let realVal: number;
        if (row.divisi === 'PRODUKSI' || row.divisi === 'GENERAL') {
          realVal = Number(row.target) || 0;
        } else {
          realVal = Number(row.real_value) || 0;
        }

        if (row.divisi === 'PRODUKSI') {
          leaderMap[`${rowShift}_${mapKey}`] = realVal;
          leaderTargetMap[`${rowShift}_${mapKey}`] = targetVal;
          leaderTotalTargetMap[mapKey] = targetVal;
        } else {
          leaderMap[`${rowShift}_${mapKey}`] = (Number(leaderMap[`${rowShift}_${mapKey}`]) || 0) + realVal;
          leaderTargetMap[`${rowShift}_${mapKey}`] = (Number(leaderTargetMap[`${rowShift}_${mapKey}`]) || 0) + targetVal;
          leaderTotalTargetMap[mapKey] = (Number(leaderTotalTargetMap[mapKey]) || 0) + targetVal;
        }

        if (!seenPoints.has(mapKey)) {
          seenPoints.add(mapKey);
          customPoints.push({ div: row.divisi, point: row.control_point, sat: row.satuan });
        }
      }
    }

    // 3. Get RCA & CAP from Deputy Post records
    const deputyRcaMap: Record<string, string> = {};
    const deputyCapMap: Record<string, string> = {};

    const { data: postData } = await supabase
      .from('duty_records')
      .select('divisi, control_point, rca, cap, station')
      .eq('tanggal', targetDate)
      .eq('is_deputy_post', true);

    if (postData) {
      for (const row of postData) {
        if (!isStationMatch(row.station, station)) continue;
        const mapKey = `${row.divisi}_${row.control_point}`;
        if (row.rca) {
          deputyRcaMap[mapKey] = deputyRcaMap[mapKey]
            ? `${deputyRcaMap[mapKey]} | ${row.rca}`
            : row.rca;
        }
        if (row.cap) {
          deputyCapMap[mapKey] = deputyCapMap[mapKey]
            ? `${deputyCapMap[mapKey]} | ${row.cap}`
            : row.cap;
        }
      }
    }

    return NextResponse.json({
      success: true,
      targetMap,
      deputyHourlyTargetMap,
      deputyRcaMap,
      deputyCapMap,
      leaderMap,
      leaderTargetMap,
      leaderTotalTargetMap,
      columns: HOURS,
      customPoints,
      shiftTargets,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat dashboard.' },
      { status: 500 }
    );
  }
}
