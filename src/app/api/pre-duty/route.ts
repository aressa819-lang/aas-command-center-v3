import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';
import { generateIdRef } from '@/lib/utils';
import { getSourceRole } from '@/lib/constants';

/**
 * POST /api/pre-duty
 * Replaces: savePreDuty(payload) from Code.gs
 * 
 * Body: {
 *   role, tanggal, shift, station, userId, jam?,
 *   data: [{ divisi, point, target, satuan, real?, ket?, jamTarget? }],
 *   evidenceUrl?
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { role, tanggal, shift, station, userId, jam, data, evidenceUrl } = body;

    if (!tanggal || !shift || !station || !data || !Array.isArray(data) || data.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Data tidak lengkap. Tanggal, Shift, Station, dan Data wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const idRef = generateIdRef();
    const sourceRole = getSourceRole(role || user.role);
    const timestamp = new Date().toISOString();

    // Determine status based on role
    let status: 'PRE' | 'PROSES' = 'PRE';
    if (sourceRole === 'LEADER' || sourceRole === 'KOORDINATOR') {
      status = 'PROSES';
    }

    // Build rows to insert
    const rows = data.map((item: {
      divisi: string;
      point: string;
      target: number | string;
      satuan: string;
      real?: number | string;
      ket?: string;
      jamTarget?: string;
    }) => {
      const jamTarget = sourceRole === 'DEPUTY'
        ? (item.jamTarget || jam || '').toString().trim()
        : '';
      const jamStored = jamTarget ? `JAM_${jamTarget}` : '';

      return {
        id_ref: idRef,
        tanggal,
        shift,
        station: station.toUpperCase(),
        divisi: item.divisi,
        control_point: item.point,
        target: Number(item.target) || 0,
        satuan: item.satuan || 'Poin',
        real_value: sourceRole === 'LEADER' || sourceRole === 'KOORDINATOR'
          ? (Number(item.real) || 0)
          : 0,
        rca: item.ket || '',
        cap: '',
        status,
        timestamp,
        user_id: userId || user.id,
        evidence_url: evidenceUrl || '',
        jam_target: jamStored,
        source_role: sourceRole,
        is_deputy_post: false,
      };
    });

    const { error } = await supabase.from('duty_records').insert(rows);

    if (error) throw error;

    const messages: Record<string, string> = {
      DEPUTY: 'Data Pre-Duty Deputy Berhasil Disimpan!',
      LEADER: 'Data Proses Berhasil Disimpan!',
      KOORDINATOR: 'Data Proses Berhasil Disimpan!',
    };

    return NextResponse.json({
      success: true,
      message: messages[sourceRole] || 'Data Pre-Duty Berhasil Disimpan!',
      idRef,
    });
  } catch (err) {
    console.error('Save pre-duty error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan data pre-duty.' },
      { status: 500 }
    );
  }
}
