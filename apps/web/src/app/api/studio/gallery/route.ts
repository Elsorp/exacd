import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

const galleryFile = path.join(process.cwd(), 'data', 'studio-gallery.json');
let memoryGallery: any[] = [];

function readGallery() {
  if (process.env.VERCEL) return memoryGallery;
  if (!fs.existsSync(galleryFile)) return memoryGallery;
  try {
    return JSON.parse(fs.readFileSync(galleryFile, 'utf8'));
  } catch {
    return memoryGallery;
  }
}

export async function GET() {
  return NextResponse.json({ assets: readGallery() });
}

export async function POST(req: Request) {
  const item = await req.json();
  const entry = { id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: new Date().toISOString(), ...item };
  memoryGallery = [entry, ...memoryGallery].slice(0, 200);
  if (!process.env.VERCEL) {
    try {
      fs.mkdirSync(path.dirname(galleryFile), { recursive: true });
      fs.writeFileSync(galleryFile, JSON.stringify(memoryGallery, null, 2));
    } catch {}
  }
  return NextResponse.json({ success: true, asset: entry });
}
