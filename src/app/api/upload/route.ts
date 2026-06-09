import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSessionUser } from '@/lib/auth';

/**
 * POST /api/upload
 * Replaces: Evidence upload via DriveApp in Code.gs
 * Uploads file to Supabase Storage bucket 'evidence-photos'
 * 
 * Body: FormData with 'file' field
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'File wajib disertakan.' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const timestamp = Date.now();
    const fileName = `${user.id}/${timestamp}_${file.name}`;

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    const { data, error } = await supabase
      .storage
      .from('evidence-photos')
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase
      .storage
      .from('evidence-photos')
      .getPublicUrl(data.path);

    return NextResponse.json({
      success: true,
      message: 'File berhasil diupload!',
      url: urlData.publicUrl,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal mengupload file.' },
      { status: 500 }
    );
  }
}
