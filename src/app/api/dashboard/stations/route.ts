import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';

/**
 * GET /api/dashboard/stations
 * Replaces: getAdminDashboardStations(targetDate) from Code.gs
 * 
 * Query: ?targetDate=2026-06-09
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const targetDate = searchParams.get('targetDate');

    const supabase = createClient();

    let query = supabase
      .from('duty_records')
      .select('station')
      .eq('source_role', 'DEPUTY')
      .eq('is_deputy_post', false);

    if (targetDate) {
      query = query.eq('tanggal', targetDate);
    }

    const { data: records } = await query;

    const stations = new Set<string>();
    if (records) {
      for (const row of records) {
        if (row.station) stations.add(row.station.toUpperCase().trim());
      }
    }

    return NextResponse.json({
      success: true,
      data: Array.from(stations),
    });
  } catch (err) {
    console.error('Get stations error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil daftar station.' },
      { status: 500 }
    );
  }
}
