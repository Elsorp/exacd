import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';


const galleryFile = path.join(process.cwd(), 'data', 'studio-gallery.json');

function readGallery() {
  if (!fs.existsSync(galleryFile)) return [];
  try {
    return JSON.parse(fs.readFileSync(galleryFile, 'utf8'));
  } catch {
    return [];
  }
}

export async function GET() {
  return NextResponse.json({ assets: readGallery() });
}

export async function POST(req: Request) {
  const item = await req.json();
  const list = readGallery();
  const entry = { id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: new Date().toISOString(), ...item };
  fs.mkdirSync(path.dirname(galleryFile), { recursive: true });
  fs.writeFileSync(galleryFile, JSON.stringify([entry, ...list].slice(0, 200), null, 2));
  return NextResponse.json({ success: true, asset: entry });
}
