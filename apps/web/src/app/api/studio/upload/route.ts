import { NextResponse } from 'next/server';
import { uploadStudioAsset } from '@/lib/studio/storage';


export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ error: 'No image file provided' }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const url = await uploadStudioAsset(buffer, safeName, file.type || 'image/png');

    return NextResponse.json({ success: true, url, fileName: safeName });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 });
  }
}
