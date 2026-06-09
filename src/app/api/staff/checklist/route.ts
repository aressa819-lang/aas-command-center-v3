import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';

/**
 * POST /api/staff/checklist
 * Replaces: saveStaffPreData(form) from Code.gs
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const { data: existing } = await createClient()
      .from('staff_checklist')
      .select('id')
      .eq('flight_id', body.flightId)
      .eq('staff_id', body.staffId)
      .single();

    if (existing) {
      return NextResponse.json(
        { success: false, message: `Data Pre-Flight untuk Flight ID ${body.flightId} sudah ada!` },
        { status: 409 }
      );
    }

    const supabase = createClient();
    const { error } = await supabase.from('staff_checklist').insert({
      flight_id: body.flightId,
      staff_id: body.staffId,
      staff_name: body.staffName,
      date: body.date,
      airline: (body.airline || '').toUpperCase(),
      flight_no: body.flightNo,
      station: (body.station || '').toUpperCase(),
      registrasi: (body.registrasi || '').toUpperCase(),
      status_flight: (body.statusFlight || '').toUpperCase(),
      eta: body.eta || '',
      etd: body.etd || '',
      equipment_request: body.equipmentRequest || {},
      komponen_request: body.komponenRequest || {},
      pre_briefing: body.preBriefing || '',
      area_tugas: body.areaTugas || '',
      status: 'PRE',
    });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Laporan PRE-FLIGHT Berhasil Disimpan!',
    });
  } catch (err) {
    console.error('Save staff pre error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan data pre-flight.' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/staff/checklist
 * Replaces: updateStaffPostData(form) from Code.gs
 */
export async function PUT(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const supabase = createClient();

    // Find the PRE record
    const { data: preRecord } = await supabase
      .from('staff_checklist')
      .select('id')
      .eq('flight_id', body.flightId)
      .eq('staff_id', body.staffId)
      .eq('status', 'PRE')
      .single();

    if (!preRecord) {
      return NextResponse.json(
        { success: false, message: 'Data Pre-Flight tidak ditemukan atau sudah Post-Flight!' },
        { status: 404 }
      );
    }

    const { error } = await supabase
      .from('staff_checklist')
      .update({
        status_flight: body.statusFlight || '',
        sta: body.sta || '',
        ata: body.ata || '',
        std: body.std || '',
        atd: body.atd || '',
        pax_down: body.paxDown || 0,
        pax_up: body.paxUp || 0,
        bag_down: body.bagDown || 0,
        bag_up: body.bagUp || 0,
        cargo_down: body.cargoDown || 0,
        cargo_up: body.cargoUp || 0,
        offload: body.offload || 'Nihil',
        equipment_actual: body.equipmentActual || {},
        post_briefing: body.postBriefing || '',
        kpi: body.kpi || {},
        status: 'POST',
      })
      .eq('id', preRecord.id);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Laporan POST-FLIGHT Berhasil Disimpan!',
    });
  } catch (err) {
    console.error('Update staff post error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan data post-flight.' },
      { status: 500 }
    );
  }
}
