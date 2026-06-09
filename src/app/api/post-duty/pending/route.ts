import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';
import { getSourceRole } from '@/lib/constants';
import { isStationMatch } from '@/lib/utils';

/**
 * GET /api/post-duty/pending
 * Replaces: getAvailablePendingList(station, tanggal, role) from Code.gs
 * 
 * Query: ?station=CGK&tanggal=2026-06-09&role=DEPUTY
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

    if (!tanggal) {
      return NextResponse.json(
        { success: false, message: 'Parameter tanggal wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const sourceRole = getSourceRole(role);

    // Get PRE status records
    const { data: records } = await supabase
      .from('duty_records')
      .select('id_ref, tanggal, shift, station, user_id, status')
      .eq('tanggal', tanggal)
      .eq('source_role', sourceRole)
      .eq('status', 'PRE')
      .eq('is_deputy_post', false);

    if (!records || records.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    // Build pending map
    type PendingEntry = { idRef: string; label: string; shift: string };
    const pendingMap: Record<string, PendingEntry> = {};

    for (const row of records) {
      if (!isStationMatch(row.station, station)) continue;

      if (role === 'DEPUTY') {
        // Deputy sees merged view per date+shift
        const mergedId = `MERGED|${row.tanggal}|${row.shift}`;
        if (!pendingMap[mergedId]) {
          pendingMap[mergedId] = {
            idRef: mergedId,
            label: `PRE / GABUNGAN / ${row.station} / ${row.tanggal} (Shift: ${row.shift})`,
            shift: row.shift,
          };
        }
      } else {
        // Leader/KK see individual records
        if (!pendingMap[row.id_ref]) {
          pendingMap[row.id_ref] = {
            idRef: row.id_ref,
            label: `PRE / ${row.user_id} / ${row.station} / ${row.tanggal} (Shift: ${row.shift})`,
            shift: row.shift,
          };
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: Object.values(pendingMap),
    });
  } catch (err) {
    console.error('Get pending list error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil daftar pending.' },
      { status: 500 }
    );
  }
}
