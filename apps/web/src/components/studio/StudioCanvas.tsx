'use client';
import React, { useEffect, useRef, useState } from 'react';
import * as fabric from 'fabric';

interface StudioCanvasProps {
  imageUrl: string;
  mode: 'ERASE' | 'EXPAND';
  onMaskReady: (maskDataUrl: string) => void;
}

export function StudioCanvas({ imageUrl, mode, onMaskReady }: StudioCanvasProps) {
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<any>(null);
  const bgImgRef = useRef<any>(null);

  const [brushSize, setBrushSize] = useState(24);
  const [ratio, setRatio] = useState<'1:1' | '9:16' | '16:9'>('1:1');
  const [imgScale, setImgScale] = useState(100);
  const [strokeCount, setStrokeCount] = useState(0);
  const [maskSaved, setMaskSaved] = useState(false);

  useEffect(() => {
    if (!canvasElRef.current) return;
    const c = new (fabric as any).Canvas(canvasElRef.current, {
      width: 400,
      height: 400,
      backgroundColor: '#0a0a0a',
      preserveObjectStacking: true,
    });

    c.on('path:created', (e: any) => {
      if (e.path) {
        e.path.set({ selectable: false, evented: false, isMaskStroke: true });
        setStrokeCount((prev) => prev + 1);
        setMaskSaved(false);
      }
    });

    fabricRef.current = c;
    return () => {
      c.dispose();
    };
  }, []);

  useEffect(() => {
    const c = fabricRef.current;
    if (!c) return;
    const dims =
      ratio === '9:16' ? { w: 270, h: 480 } : ratio === '16:9' ? { w: 480, h: 270 } : { w: 400, h: 400 };
    c.setDimensions(dims);
    c.isDrawingMode = mode === 'ERASE';
    if (c.freeDrawingBrush) {
      c.freeDrawingBrush.color = 'rgba(245, 158, 11, 0.85)';
      c.freeDrawingBrush.width = brushSize;
    }
    if (bgImgRef.current) {
      bgImgRef.current.set({ selectable: mode === 'EXPAND', evented: mode === 'EXPAND' });
      c.renderAll();
    }
  }, [mode, brushSize, ratio]);

  useEffect(() => {
    const c = fabricRef.current;
    if (!c || !imageUrl) return;
    c.clear();
    c.backgroundColor = '#0a0a0a';
    setStrokeCount(0);
    setMaskSaved(false);

    const imgEl = new Image();
    imgEl.crossOrigin = 'anonymous';
    imgEl.onload = () => {
      const fImg = new (fabric as any).FabricImage(imgEl);
      const baseScale = Math.min((c.getWidth() * 0.78) / imgEl.width, (c.getHeight() * 0.78) / imgEl.height);
      fImg.set({
        scaleX: baseScale,
        scaleY: baseScale,
        left: (c.getWidth() - imgEl.width * baseScale) / 2,
        top: (c.getHeight() - imgEl.height * baseScale) / 2,
        selectable: mode === 'EXPAND',
        evented: mode === 'EXPAND',
        cornerColor: '#f59e0b',
        borderColor: '#f59e0b',
        transparentCorners: false,
      });
      bgImgRef.current = fImg;
      setImgScale(100);
      c.add(fImg);
      c.renderAll();
    };
    imgEl.src = imageUrl;
  }, [imageUrl, ratio]);

  const handleScaleChange = (pct: number) => {
    setImgScale(pct);
    const c = fabricRef.current;
    const img = bgImgRef.current;
    if (!c || !img) return;
    const baseScale = Math.min((c.getWidth() * 0.78) / img.width, (c.getHeight() * 0.78) / img.height);
    const nextScale = baseScale * (pct / 100);
    img.set({
      scaleX: nextScale,
      scaleY: nextScale,
      left: (c.getWidth() - img.width * nextScale) / 2,
      top: (c.getHeight() - img.height * nextScale) / 2,
    });
    c.renderAll();
    setMaskSaved(false);
  };

  const undoLastStroke = () => {
    const c = fabricRef.current;
    if (!c) return;
    const strokes = c.getObjects().filter((o: any) => o.isMaskStroke);
    if (strokes.length > 0) {
      c.remove(strokes[strokes.length - 1]);
      setStrokeCount((prev) => Math.max(0, prev - 1));
      setMaskSaved(false);
      c.renderAll();
    }
  };

  const resetCanvas = () => {
    const c = fabricRef.current;
    if (!c) return;
    c.getObjects()
      .filter((o: any) => o.isMaskStroke)
      .forEach((o: any) => c.remove(o));
    setStrokeCount(0);
    setMaskSaved(false);
    handleScaleChange(100);
  };

  const exportMask = () => {
    const c = fabricRef.current;
    if (!c) return;

    if (mode === 'ERASE') {
      // Export clean white-on-black binary mask for LaMa inpainting
      const img = bgImgRef.current;
      const strokes = c.getObjects().filter((o: any) => o.isMaskStroke);
      if (img) img.visible = false;
      c.backgroundColor = '#000000';
      strokes.forEach((s: any) => s.set({ stroke: '#ffffff' }));
      c.renderAll();

      const binaryMask = c.toDataURL({ format: 'png', multiplier: 1 });

      // Restore visual preview
      if (img) img.visible = true;
      c.backgroundColor = '#0a0a0a';
      strokes.forEach((s: any) => s.set({ stroke: 'rgba(245, 158, 11, 0.85)' }));
      c.renderAll();

      setMaskSaved(true);
      onMaskReady(binaryMask);
    } else {
      // Export framed outpaint canvas for Flux Fill
      setMaskSaved(true);
      onMaskReady(c.toDataURL({ format: 'png', multiplier: 1 }));
    }
  };

  return React.createElement(
    'div',
    { className: 'space-y-3 bg-neutral-950 p-4 rounded-xl border border-amber-500/30' },
    React.createElement(
      'div',
      { className: 'flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-2.5' },
      React.createElement(
        'div',
        null,
        React.createElement(
          'span',
          { className: 'text-xs font-bold text-amber-400 block' },
          mode === 'ERASE' ? 'Interactive Magic Eraser (Brush Mask)' : 'AI Outpaint Canvas Framing'
        ),
        React.createElement(
          'span',
          { className: 'text-[10px] text-neutral-400' },
          mode === 'ERASE'
            ? `Paint over stray threads or tags (${strokeCount} stroke${strokeCount === 1 ? '' : 's'})`
            : 'Drag or resize garment inside the target social/web frame'
        )
      ),
      mode === 'ERASE'
        ? React.createElement(
            'div',
            { className: 'flex items-center gap-2' },
            React.createElement('span', { className: 'text-[11px] text-neutral-400' }, `Brush: ${brushSize}px`),
            React.createElement('input', {
              type: 'range',
              min: 6,
              max: 64,
              value: brushSize,
              onChange: (e: any) => setBrushSize(Number(e.target.value)),
              className: 'w-24 accent-amber-500 cursor-pointer',
            })
          )
        : React.createElement(
            'div',
            { className: 'flex items-center gap-1.5' },
            (['1:1', '9:16', '16:9'] as const).map((r) =>
              React.createElement(
                'button',
                {
                  key: r,
                  type: 'button',
                  onClick: () => setRatio(r),
                  className: `px-2.5 py-1 text-[11px] rounded-lg transition ${
                    ratio === r ? 'bg-amber-500 text-black font-bold' : 'bg-neutral-900 text-neutral-300'
                  }`,
                },
                r === '1:1' ? '1:1 Square' : r === '9:16' ? '9:16 Reels' : '16:9 Banner'
              )
            )
          )
    ),
    mode === 'EXPAND' &&
      React.createElement(
        'div',
        { className: 'flex items-center justify-between gap-3 text-[11px] text-neutral-400 px-1' },
        React.createElement('span', null, `Subject Zoom: ${imgScale}%`),
        React.createElement('input', {
          type: 'range',
          min: 40,
          max: 140,
          value: imgScale,
          onChange: (e: any) => handleScaleChange(Number(e.target.value)),
          className: 'w-40 accent-amber-500 cursor-pointer',
        })
      ),
    React.createElement(
      'div',
      { className: 'flex justify-center bg-black/70 rounded-xl p-3 border border-dashed border-neutral-800 overflow-auto' },
      React.createElement('canvas', { ref: canvasElRef })
    ),
    React.createElement(
      'div',
      { className: 'flex flex-wrap items-center justify-between gap-2 pt-1' },
      React.createElement(
        'div',
        { className: 'flex gap-2' },
        mode === 'ERASE' &&
          React.createElement(
            'button',
            {
              type: 'button',
              onClick: undoLastStroke,
              disabled: strokeCount === 0,
              className: 'px-3 py-1.5 text-xs rounded-lg bg-neutral-900 text-neutral-300 border border-neutral-800 disabled:opacity-40',
            },
            'Undo Stroke'
          ),
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: resetCanvas,
            className: 'px-3 py-1.5 text-xs rounded-lg bg-neutral-900 text-neutral-300 border border-neutral-800',
          },
          'Reset'
        )
      ),
      React.createElement(
        'button',
        {
          type: 'button',
          onClick: exportMask,
          className: `px-3.5 py-1.5 text-xs font-bold rounded-lg border transition ${
            maskSaved
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
          }`,
        },
        maskSaved ? '✓ Mask Applied to Job' : mode === 'ERASE' ? 'Apply Eraser Mask' : 'Apply Outpaint Frame'
      )
    )
  );
}
