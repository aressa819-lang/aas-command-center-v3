import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';
import { parseJamTarget, isStationMatch } from '@/lib/utils';
import { getSourceRole } from '@/lib/constants';

/**
 * GET /api/pre-duty/targets
 * Replaces: getPreDutyTargetsAndCustomPoints(station, tanggal, role, jamShift) from Code.gs
 * 
 * Query: ?station=CGK&tanggal=2026-06-09&role=LEADER&jamShift=07:00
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
    const role = searchParams.get('role') || user.role;
    const jamShift = searchParams.get('jamShift') || '';

    if (!tanggal) {
      return NextResponse.json(
        { success: false, message: 'Parameter tanggal wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const sourceRole = getSourceRole(role);

    let targetMap: Record<string, number> = {};
    const customPoints: Array<{ div: string; point: string; sat: string; jam?: string }> = [];
    const seenPoints = new Set<string>();
    let hasJamMatch = false;
    const hourlyTargetMap: Record<string, number> = {};

    // 1. Get own data (from DB_LEADER/DB_KOORDINATOR equivalent)
    if (sourceRole !== 'DEPUTY') {
      const { data: ownData } = await supabase
        .from('duty_records')
        .select('*')
        .eq('tanggal', tanggal)
        .eq('source_role', sourceRole)
        .eq('is_deputy_post', false);

      if (ownData) {
        for (const row of ownData) {
          if (!isStationMatch(row.station, station)) continue;
          const mapKey = `${row.divisi}_${row.control_point}`;
          if (row.target !== null && row.target !== 0) {
            targetMap[mapKey] = row.target;
          }
        }
      }
    }

    // 2. Get Deputy data
    const { data: deputyData } = await supabase
      .from('duty_records')
      .select('*')
      .eq('tanggal', tanggal)
      .eq('source_role', 'DEPUTY')
      .eq('is_deputy_post', false);

    if (deputyData) {
      if (role === 'LEADER' && jamShift) {
        // LEADER MODE: target from Deputy for specific hour only
        targetMap = {};

        for (const row of deputyData) {
          if (!isStationMatch(row.station, station)) continue;
          const rowJam = parseJamTarget(row.jam_target || '');

          if (rowJam === jamShift) {
            hasJamMatch = true;
            const mapKey = `${row.divisi}_${row.control_point}`;
            if (row.target !== null) {
              targetMap[mapKey] = (targetMap[mapKey] || 0) + row.target;
            }
            if (!seenPoints.has(mapKey)) {
              seenPoints.add(mapKey);
              customPoints.push({
                div: row.divisi,
                point: row.control_point,
                sat: row.satuan,
                jam: rowJam,
              });
            }
          }
        }
      } else {
        // OTHER MODES: aggregate all Deputy data
        for (const row of deputyData) {
          if (!isStationMatch(row.station, station)) continue;
          const rowJam = parseJamTarget(row.jam_target || '');
          const mapKey = `${row.divisi}_${row.control_point}`;

          if (rowJam && row.target !== null) {
            hourlyTargetMap[`${rowJam}_${mapKey}`] = (hourlyTargetMap[`${rowJam}_${mapKey}`] || 0) + row.target;
          }
          if (targetMap[mapKey] === undefined && row.target !== null) {
            targetMap[mapKey] = row.target;
          }
          if (!seenPoints.has(mapKey)) {
            seenPoints.add(mapKey);
            customPoints.push({
              div: row.divisi,
              point: row.control_point,
              sat: row.satuan,
              jam: rowJam,
            });
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      targetMap,
      customPoints,
      isHourlyTarget: hasJamMatch,
      hourlyTargetMap,
    });
  } catch (err) {
    console.error('Get targets error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data target.' },
      { status: 500 }
    );
  }
}
