import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';

/**
 * GET /api/staff/checklist/pending
 * Replaces: getStaffPendingFlights(staffId) from Code.gs
 * 
 * Query: ?staffId=12345
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get('staffId') || user.id;

    const supabase = createClient();

    const { data: pending, error } = await supabase
      .from('staff_checklist')
      .select('flight_id, date, airline, flight_no, registrasi, status_flight, equipment_request, komponen_request')
      .eq('staff_id', staffId)
      .eq('status', 'PRE')
      .order('date', { ascending: false });

    if (error) throw error;

    // Map to expected format
    const result = (pending || []).map(row => ({
      flightId: row.flight_id,
      date: row.date,
      airline: row.airline,
      flightNo: row.flight_no,
      registrasi: row.registrasi,
      route: row.status_flight,
      equipmentRequest: row.equipment_request,
      komponenRequest: row.komponen_request,
    }));

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error('Get pending flights error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data pending flights.' },
      { status: 500 }
    );
  }
}
