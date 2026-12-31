import { NextResponse } from 'next/server';

const BACKEND_API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4200').replace(/\/$/, '');

export async function GET() {
  try {
    const res = await fetch(`${BACKEND_API}/operations/studio-gallery`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json({ assets: Array.isArray(data.assets) ? data.assets : [] });
    }
  } catch {}
  return NextResponse.json({ assets: [] });
}

export async function POST(req: Request) {
  const item = await req.json();
  try {
    const res = await fetch(`${BACKEND_API}/operations/studio-gallery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data);
    }
  } catch {}
  return NextResponse.json({ success: false, error: 'Failed to persist gallery asset to Neon DB' }, { status: 500 });
}
