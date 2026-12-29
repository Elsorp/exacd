import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const { inputProps, width = 540, height = 960 } = await req.json();

    const entryPoint = path.join(process.cwd(), 'src', 'remotion', 'index.ts');
    const rendersDir = path.join(process.cwd(), 'public', 'renders');
    fs.mkdirSync(rendersDir, { recursive: true });

    const fileName = `exacd-ad-${Date.now()}.mp4`;
    const outputLocation = path.join(rendersDir, fileName);

    const serveUrl = await bundle({ entryPoint });
    const baseComp = await selectComposition({
      serveUrl,
      id: 'ExacdAd',
      inputProps,
    });

    const composition = { ...baseComp, width, height };

    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      outputLocation,
      inputProps,
    });

    return NextResponse.json({
      success: true,
      videoUrl: `/renders/${fileName}`,
      fileName,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'MP4 render failed' }, { status: 500 });
  }
}
