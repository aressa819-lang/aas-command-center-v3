import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';

/**
 * POST /api/staff/baggage
 * Replaces: saveStaffBgeDepData(payload) from Code.gs
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const supabase = createClient();

    // Check for duplicate flight ID
    if (body.flightId) {
      const { data: existing } = await supabase
        .from('staff_baggage')
        .select('id')
        .eq('flight_id', body.flightId.trim())
        .single();

      if (existing) {
        return NextResponse.json(
          { success: false, message: `Laporan untuk Flight ID ${body.flightId} sudah pernah dikirim sebelumnya!` },
          { status: 409 }
        );
      }
    }

    const { error } = await supabase.from('staff_baggage').insert({
      staff_id: body.staffId || user.id,
      staff_name: body.staffName || user.nama,
      station: (body.station || user.station).toUpperCase(),
      date: body.date,
      flight_id: body.flightId,
      airline: body.airline,
      flight_no: body.flightNo,
      inbound: Number(body.inbound) || 0,
      transit: Number(body.transit) || 0,
      closing_summary: body.closingSummary || '',
      findings_summary: body.findingsSummary || '',
    });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Laporan Baggage Handling Departure berhasil dikirim ke database!',
    });
  } catch (err) {
    console.error('Save baggage error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan data baggage handling.' },
      { status: 500 }
    );
  }
}
