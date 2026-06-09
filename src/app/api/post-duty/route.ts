import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';
import { generateIdRef } from '@/lib/utils';
import { getSourceRole } from '@/lib/constants';

/**
 * GET /api/post-duty
 * Replaces: getPendingPostByIdRef(idRef, role) from Code.gs
 * 
 * Query: ?idRef=ID-xxx&role=DEPUTY
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const idRef = searchParams.get('idRef');
    const role = searchParams.get('role') || user.role;

    if (!idRef) {
      return NextResponse.json(
        { success: false, message: 'Parameter idRef wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const sourceRole = getSourceRole(role);

    if (role === 'DEPUTY' && idRef.startsWith('MERGED|')) {
      // Merged view for Deputy
      const parts = idRef.split('|');
      const targetDate = parts[1];
      const targetShift = parts[2];

      const { data: records } = await supabase
        .from('duty_records')
        .select('*')
        .eq('tanggal', targetDate)
        .eq('shift', targetShift)
        .eq('source_role', 'DEPUTY')
        .eq('status', 'PRE')
        .eq('is_deputy_post', false);

      if (!records) {
        return NextResponse.json({ success: true, data: [] });
      }

      // Merge by control point (sum targets)
      type MergedEntry = typeof records[0] & { id_ref: string };
      const mergedMap: Record<string, MergedEntry> = {};

      for (const row of records) {
        const cpKey = `${row.divisi}_${row.control_point}`;
        if (!mergedMap[cpKey]) {
          mergedMap[cpKey] = { ...row, id_ref: idRef, target: 0 };
        }
        mergedMap[cpKey].target += Number(row.target) || 0;
      }

      return NextResponse.json({
        success: true,
        data: Object.values(mergedMap),
      });
    } else {
      // Normal view by idRef
      const { data: records } = await supabase
        .from('duty_records')
        .select('*')
        .eq('id_ref', idRef)
        .eq('source_role', sourceRole)
        .eq('status', 'PRE');

      return NextResponse.json({
        success: true,
        data: records || [],
      });
    }
  } catch (err) {
    console.error('Get post-duty data error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data post-duty.' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/post-duty
 * Replaces: updatePostDuty(payload) from Code.gs
 * 
 * Body: {
 *   role, station, userId,
 *   results: [{ idRef, divisi, point, target, satuan, real, rca, cap }],
 *   evidenceUrl?
 * }
 */
export async function PUT(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { role, station, userId, results, evidenceUrl } = body;

    if (!results || !Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Data hasil tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const sourceRole = getSourceRole(role || user.role);
    let updatedCount = 0;

    const isMerged = results[0]?.idRef?.startsWith('MERGED|');

    if (sourceRole === 'DEPUTY' && isMerged) {
      // Deputy merged post-duty → save to duty_records with is_deputy_post = true
      const parts = results[0].idRef.split('|');
      const targetDate = parts[1];
      const targetShift = parts[2];

      // Insert merged post-duty records
      const postRows = results.map((res: {
        idRef: string;
        divisi: string;
        point: string;
        target: number;
        satuan: string;
        real: number;
        rca: string;
        cap: string;
      }) => ({
        id_ref: res.idRef,
        tanggal: targetDate,
        shift: targetShift,
        station: (station || user.station).toUpperCase(),
        divisi: res.divisi,
        control_point: res.point,
        target: Number(res.target) || 0,
        satuan: res.satuan || 'Poin',
        real_value: Number(res.real) || 0,
        rca: res.rca || '',
        cap: res.cap || '',
        status: 'POST' as const,
        timestamp: new Date().toISOString(),
        user_id: userId || user.id,
        evidence_url: evidenceUrl || '',
        jam_target: 'GABUNGAN',
        source_role: 'DEPUTY' as const,
        is_deputy_post: true,
      }));

      const { error: insertError } = await supabase
        .from('duty_records')
        .insert(postRows);

      if (insertError) throw insertError;

      // Update original PRE rows to POST
      const { data: updatedRows, error: updateError } = await supabase
        .from('duty_records')
        .update({ status: 'POST' })
        .eq('tanggal', targetDate)
        .eq('shift', targetShift)
        .eq('source_role', 'DEPUTY')
        .eq('status', 'PRE')
        .eq('is_deputy_post', false)
        .select('id');

      if (updateError) throw updateError;
      updatedCount = updatedRows?.length || 0;

      return NextResponse.json({
        success: true,
        message: `Data Post-Duty Gabungan Berhasil Disimpan! (${updatedCount} baris PRE diselesaikan)`,
      });
    } else {
      // Normal post-duty update (Leader/KK)
      for (const res of results) {
        const { error } = await supabase
          .from('duty_records')
          .update({
            real_value: Number(res.real) || 0,
            rca: res.rca || '',
            cap: res.cap || '',
            status: 'POST',
            evidence_url: evidenceUrl || '',
            user_id: userId || user.id,
          })
          .eq('id_ref', res.idRef)
          .eq('divisi', res.divisi)
          .eq('control_point', res.point)
          .eq('source_role', sourceRole);

        updatedCount++;
      }

      return NextResponse.json({
        success: true,
        message: `Data Post-Duty Berhasil Disimpan! (${updatedCount} baris terupdate)`,
      });
    }
  } catch (err) {
    console.error('Update post-duty error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan data post-duty.' },
      { status: 500 }
    );
  }
}
