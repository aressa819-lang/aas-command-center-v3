import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';

/**
 * POST /api/staff/passasi
 * Replaces: saveStaffPCData(payload) from Code.gs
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
        .from('staff_passasi')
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

    const { error } = await supabase.from('staff_passasi').insert({
      staff_id: body.staffId || user.id,
      staff_name: body.staffName || user.nama,
      station: (body.station || user.station).toUpperCase(),
      date: body.date,
      flight_id: body.flightId,
      airline: body.airline,
      flight_no: body.flightNo,
      closing_baggage: Number(body.closingBaggage) || 0,
      wheelchair: Number(body.wheelchair) || 0,
      sepeda: Number(body.sepeda) || 0,
      surfboard: Number(body.surfboard) || 0,
      prebook_meal: Number(body.preBookMeal) || 0,
    });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Laporan Passasi Control berhasil dikirim ke database!',
    });
  } catch (err) {
    console.error('Save passasi error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan data passasi control.' },
      { status: 500 }
    );
  }
}
