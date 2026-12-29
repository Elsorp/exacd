import { NextResponse } from 'next/server';
import { dispatchAITask, StudioToolType } from '@/lib/studio/ai/router';

export async function POST(req: Request) {
  const body = await req.json();

  if (body.method === 'tools/list') {
    return NextResponse.json({
      jsonrpc: '2.0',
      id: body.id,
      result: {
        tools: [
          { name: 'exacd_remove_bg', description: 'Instant AI background cutout for Ex-ACD garments', inputSchema: { type: 'object', properties: { inputUrl: { type: 'string' } }, required: ['inputUrl'] } },
          { name: 'exacd_product_scene', description: 'Generate luxury lifestyle staging for garments/shoes', inputSchema: { type: 'object', properties: { inputUrl: { type: 'string' }, prompt: { type: 'string' } }, required: ['inputUrl', 'prompt'] } },
          { name: 'exacd_virtual_tryon', description: 'Dress AI fashion model or customer photo in Ex-ACD carment', inputSchema: { type: 'object', properties: { inputUrl: { type: 'string' }, modelImageUrl: { type: 'string' } }, required: ['inputUrl', 'modelImageUrl'] } }
        ]
      }
    });
  }

  if (body.method === 'tools/call') {
    const toolMap: Record<string, StudioToolType> = {
      exacd_remove_bg: 'REMOVE_BG',
      exacd_product_scene: 'PRODUCT_SCENE',
      exacd_virtual_tryon: 'VIRTUAL_FITTING'
    };
    const tool = toolMap[body.params.name];
    const outputUrl = await dispatchAITask({ tool, ...body.params.arguments });
    return NextResponse.json({ jsonrpc: '2.0', id: body.id, result: { content: [{ type: 'text', text: outputUrl }] } });
  }

  return NextResponse.json({ error: 'Unsupported MCP method' }, { status: 400 });
}
