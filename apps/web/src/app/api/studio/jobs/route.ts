import { NextResponse } from 'next/server';
import { dispatchAITask, StudioToolType } from '@/lib/studio/ai/router';
import { runVisualQACheck } from '@/lib/studio/ai/qa-agent';

export async function POST(req: Request) {
  try {
    const { tool, items, prompt, config } = await req.json();
    const results = await Promise.all(
      items.map(async (item: { inputUrl: string; maskUrl?: string; sku?: string }) => {
        const outputUrl = await dispatchAITask({
          tool: tool as StudioToolType,
          inputUrl: item.inputUrl,
          maskUrl: item.maskUrl,
          prompt,
          config,
        });
        const qa = await runVisualQACheck(item.inputUrl, outputUrl, tool);
        return { sku: item.sku || 'CUSTOM', inputUrl: item.inputUrl, outputUrl, qa };
      })
    );
    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
