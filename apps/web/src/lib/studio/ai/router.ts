export type StudioToolType =
  | 'REMOVE_BG'
  | 'REMOVE_OBJECT'
  | 'AI_EXPAND'
  | 'PRODUCT_SCENE'
  | 'AI_MODEL_TRYON'
  | 'VIRTUAL_FITTING'
  | 'IMAGE_TO_VIDEO'
  | 'VIDEO_AD_TEMPLATE';

export async function dispatchAITask(payload: {
  tool: StudioToolType;
  inputUrl: string;
  maskUrl?: string | null;
  prompt?: string | null;
  config?: Record<string, any>;
}): Promise<string> {
  switch (payload.tool) {
    case 'REMOVE_BG':
      return callFal('fal-ai/bria/background/remove', { image_url: payload.inputUrl });
    case 'REMOVE_OBJECT':
      return callFal('fal-ai/lama', { image_url: payload.inputUrl, mask_url: payload.maskUrl });
    case 'AI_EXPAND':
      return callFal('fal-ai/flux-pro/v1/fill', {
        image_url: payload.inputUrl,
        prompt: payload.prompt || 'seamless luxury fashion studio background',
      });
    case 'AI_MODEL_TRYON':
    case 'VIRTUAL_FITTING':
      return callFashn({
        garment_image: payload.inputUrl,
        model_image: payload.config?.modelImageUrl,
        category: payload.config?.category || 'tops',
      });
    case 'PRODUCT_SCENE':
      return callFal('fal-ai/flux-control-lora-depth', {
        image_url: payload.inputUrl,
        prompt: payload.prompt,
      });
    case 'IMAGE_TO_VIDEO':
    case 'VIDEO_AD_TEMPLATE':
      return callFal('fal-ai/kling-video/v1.6/pro/image-to-video', {
        image_url: payload.inputUrl,
        prompt: payload.prompt || 'smooth luxury fashion editorial camera movement',
        duration: payload.config?.duration || '5',
      });
    default:
      throw new Error('Unsupported studio tool: ' + payload.tool);
  }
}

async function callFal(endpoint: string, body: Record<string, any>): Promise<string> {
  const res = await fetch('https://fal.run' + endpoint, {
    method: 'POST',
    headers: { Authorization: 'Key ' + process.env.FAL_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Fal API Error: ' + res.statusText);
  const data = await res.json();
  return data.image?.url || data.video?.url;
}

async function callFashn(body: Record<string, any>): Promise<string> {
  const res = await fetch('https://fashn.ai', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.FASHN_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Fashn API Error: ' + res.statusText);
  const data = await res.json();
  return data.output[0];
}

