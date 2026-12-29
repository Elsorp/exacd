'use client';
import React, { useEffect, useState } from 'react';
import { Product } from './types';
import { StudioCanvas } from '../components/studio/StudioCanvas';
import { VideoAdMaker } from '../components/studio/VideoAdMaker';

const TOOLS = [
  { id: 'REMOVE_BG', label: 'Instant Cutout', desc: 'Remove backgrounds on garments & shoes' },
  { id: 'PRODUCT_SCENE', label: 'AI Product Staging', desc: 'Generate luxury editorial backgrounds' },
  { id: 'AI_MODEL_TRYON', label: 'AI Fashion Models', desc: 'Dress AI models in Ex-ACD garments' },
  { id: 'VIRTUAL_FITTING', label: 'Virtual Try-On', desc: 'Digital fitting room preview' },
  { id: 'REMOVE_OBJECT', label: 'Magic Eraser', desc: 'Clean up stray threads, tags, or flaws' },
  { id: 'AI_EXPAND', label: 'AI Background Expand', desc: 'Outpaint for 9:16 Reels or 16:9 banners' },
  { id: 'VIDEO_AD_TEMPLATE', label: 'Video Ad Maker', desc: 'Meta, TikTok & YouTube product videos' },
];

export function VisualStudioPanel({
  products = [],
  onNotify,
}: {
  products: Product[];
  onNotify?: (msg: string) => void;
}) {
  const [activeTool, setActiveTool] = useState('REMOVE_BG');
  const [selectedId, setSelectedId] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [maskUrl, setMaskUrl] = useState('');
  const [modelImageUrl, setModelImageUrl] = useState('');
  const [prompt, setPrompt] = useState('');
  const [batchMode, setBatchMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'STUDIO' | 'GALLERY'>('STUDIO');
  const [galleryAssets, setGalleryAssets] = useState<any[]>([]);

  const loadGallery = async () => {
    try {
      const r = await fetch('/api/studio/gallery');
      const d = await r.json();
      if (Array.isArray(d.assets)) setGalleryAssets(d.assets);
    } catch {}
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const onCatalogPick = (id: string) => {
    setSelectedId(id);
    const p = products.find((x) => x.id === id);
    if (p) {
      if (p.imageUrl) setInputUrl(p.imageUrl);
      setPrompt(`${p.title} (${p.archetype}) - GHS ${p.basePriceGHS} / USD ${p.basePriceUSD} editorial shoot`);
    }
  };

  const handleFileUpload = async (file: File | undefined, target: 'GARMENT' | 'MODEL') => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/studio/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) {
        if (target === 'GARMENT') setInputUrl(data.url);
        else setModelImageUrl(data.url);
        onNotify?.(`Uploaded ${file.name} to Studio`);
      }
    } finally {
      setUploading(false);
    }
  };

  const runJob = async () => {
    const items = batchMode
      ? products
          .filter((p) => Boolean(p.imageUrl))
          .map((p) => ({ inputUrl: p.imageUrl!, maskUrl, sku: p.variants[0]?.sku || p.title }))
      : inputUrl
      ? [{ inputUrl, maskUrl, sku: products.find((p) => p.id === selectedId)?.variants[0]?.sku || 'EXACD-CUSTOM' }]
      : [];

    if (items.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch('/api/studio/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: activeTool, items, prompt, config: { modelImageUrl } }),
      });
      const data = await res.json();
      if (data.results) {
        setResults((prev) => [...data.results, ...prev]);
        for (const item of data.results) {
          await fetch('/api/studio/gallery', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...item, tool: activeTool, prompt }) });
        }
        loadGallery();
        onNotify?.(`Generated ${data.results.length} studio asset(s) with Visual QA check`);
      }
    } finally {
      setLoading(false);
    }
  };

  const isTryOn = activeTool === 'AI_MODEL_TRYON' || activeTool === 'VIRTUAL_FITTING';
  const isCanvas = (activeTool === 'REMOVE_OBJECT' || activeTool === 'AI_EXPAND') && Boolean(inputUrl);
  const batchCount = products.filter((p) => Boolean(p.imageUrl)).length;
  const btnLabel = loading
    ? 'Generating Asset & Running Visual QA...'
    : batchMode
    ? `Run Batch On ${batchCount} Catalog Items`
    : 'Generate Studio Asset';
  return React.createElement(
    'div',
    { className: 'space-y-6 text-white' },
    React.createElement(
      'div',
      { className: 'flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-4' },
      React.createElement(
        'div',
        null,
        React.createElement('h2', { className: 'text-xl font-bold tracking-tight' }, 'Creative & Visual Studio'),
        React.createElement('p', { className: 'text-xs text-neutral-400' }, `AI Photography, Virtual Try-On, Video Ads & Visual QA (${products.length} Catalog Pieces Synced)`)
      ),
      React.createElement(
        'div',
        { className: 'flex items-center gap-3' },
        React.createElement(
          'label',
          { className: 'flex items-center gap-2 text-xs text-neutral-300 cursor-pointer' },
          React.createElement('input', { type: 'checkbox', checked: batchMode, onChange: (e: any) => setBatchMode(e.target.checked), className: 'accent-amber-500' }),
          'Batch All Catalog Items'
        ),
        React.createElement('button', { type: 'button', onClick: () => setActiveTab(activeTab === 'STUDIO' ? 'GALLERY' : 'STUDIO'), className: 'px-3 py-1.5 text-xs font-bold rounded-xl bg-neutral-900 border border-amber-500/40 text-amber-300 hover:bg-neutral-800 transition' }, activeTab === 'STUDIO' ? `Gallery History (${galleryAssets.length})` : '? Back to Studio'),
        React.createElement('span', { className: 'px-2.5 py-1 text-[10px] rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40' }, 'MCP & API Active')
      )
    ),
    activeTab === 'GALLERY'
      ? React.createElement(
          'div',
          { className: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' },
          galleryAssets.length === 0
            ? React.createElement('p', { className: 'text-xs text-neutral-400 col-span-full py-8 text-center' }, 'No generated assets yet. Run any Studio tool to populate your Ex-ACD Gallery.')
            : galleryAssets.map((g) =>
                React.createElement(
                  'div',
                  { key: g.id, className: 'bg-neutral-900/70 border border-neutral-800 rounded-2xl p-4 space-y-3' },
                  React.createElement('img', { src: g.outputUrl, alt: g.sku, className: 'w-full h-48 object-cover rounded-xl bg-black' }),
                  React.createElement(
                    'div',
                    { className: 'flex items-center justify-between text-xs' },
                    React.createElement('span', { className: 'font-bold text-amber-400' }, g.sku),
                    React.createElement('span', { className: 'text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300' }, g.tool)
                  ),
                  React.createElement('p', { className: 'text-[11px] text-neutral-400 line-clamp-2' }, g.qa?.notes || g.prompt),
                  React.createElement('a', { href: g.outputUrl, target: '_blank', rel: 'noreferrer', download: true, className: 'block text-center py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold text-xs' }, 'Open / Download Asset')
                )
              )
        )
      : React.createElement(
          'div',
          { className: 'grid grid-cols-1 lg:grid-cols-12 gap-6' },
      React.createElement(
        'div',
        { className: 'lg:col-span-4 space-y-2' },
        TOOLS.map((t) =>
          React.createElement(
            'button',
            {
              key: t.id,
              onClick: () => setActiveTool(t.id),
              className: `w-full text-left p-3 rounded-xl border transition ${activeTool === t.id ? 'bg-amber-500/15 border-amber-500 text-white' : 'bg-neutral-900/60 border-neutral-800 text-neutral-300 hover:border-neutral-700'}`,
            },
            React.createElement('div', { className: 'font-semibold text-sm' }, t.label),
            React.createElement('div', { className: 'text-xs text-neutral-400' }, t.desc)
          )
        )
      ),
      React.createElement(
        'div',
        { className: 'lg:col-span-8 bg-neutral-900/60 border border-neutral-800 rounded-2xl p-5 space-y-4' },
        !batchMode &&
          React.createElement(
            'div',
            { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
            React.createElement(
              'div',
              null,
              React.createElement('label', { className: 'block text-xs text-neutral-400 mb-1' }, 'Select Ex-ACD Catalog Product'),
              React.createElement(
                'select',
                { value: selectedId, onChange: (e: any) => onCatalogPick(e.target.value), className: 'w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-sm' },
                React.createElement('option', { value: '' }, '-- Choose from Ex-ACD Catalog --'),
                products.map((p) => React.createElement('option', { key: p.id, value: p.id }, `${p.title} (${p.archetype})`))
              )
            ),
            React.createElement(
              'div',
              null,
              React.createElement('label', { className: 'block text-xs text-neutral-400 mb-1' }, uploading ? 'Uploading Photo...' : 'Upload Garment Photo or Paste URL'),
              React.createElement('div', { onDragOver: (e: any) => e.preventDefault(), onDrop: (e: any) => { e.preventDefault(); handleFileUpload(e.dataTransfer.files?.[0], 'GARMENT'); }, className: 'mb-2 border border-dashed border-amber-500/40 rounded-xl p-2.5 text-center bg-neutral-950/60 hover:bg-neutral-900/60 transition' },
                React.createElement('label', { className: 'cursor-pointer text-xs text-amber-300 font-semibold block' }, 'Drag & Drop Garment Photo or Click to Browse',
                  React.createElement('input', { type: 'file', accept: 'image/*', onChange: (e: any) => handleFileUpload(e.target.files?.[0], 'GARMENT'), className: 'hidden' })
                )
              ),
              React.createElement('input', { value: inputUrl, onChange: (e: any) => setInputUrl(e.target.value), placeholder: 'https://... kente-garment.png', className: 'w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-sm' })
            )
          ),
        isCanvas && React.createElement(StudioCanvas, { imageUrl: inputUrl, mode: activeTool === 'REMOVE_OBJECT' ? 'ERASE' : 'EXPAND', onMaskReady: (m) => { setMaskUrl(m); onNotify?.('Canvas mask captured'); } }),
        activeTool === 'VIDEO_AD_TEMPLATE' && React.createElement(VideoAdMaker, { mediaUrl: results[0]?.outputUrl || inputUrl, selectedProduct: products.find((p) => p.id === selectedId) }),
        isTryOn &&
          React.createElement(
            'div',
            null,
            React.createElement('label', { className: 'block text-xs text-neutral-400 mb-1' }, 'Upload Model / Customer Photo or Paste URL'),
            React.createElement('div', { onDragOver: (e: any) => e.preventDefault(), onDrop: (e: any) => { e.preventDefault(); handleFileUpload(e.dataTransfer.files?.[0], 'MODEL'); }, className: 'mb-2 border border-dashed border-amber-500/40 rounded-xl p-2.5 text-center bg-neutral-950/60 hover:bg-neutral-900/60 transition' },
              React.createElement('label', { className: 'cursor-pointer text-xs text-amber-300 font-semibold block' }, 'Drag & Drop Model Photo or Click to Browse',
                React.createElement('input', { type: 'file', accept: 'image/*', onChange: (e: any) => handleFileUpload(e.target.files?.[0], 'MODEL'), className: 'hidden' })
              )
            ),
            React.createElement('input', { value: modelImageUrl, onChange: (e: any) => setModelImageUrl(e.target.value), placeholder: 'https://... model-portrait.jpg', className: 'w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-sm' })
          ),
        React.createElement(
          'div',
          null,
          React.createElement('label', { className: 'block text-xs text-neutral-400 mb-1' }, 'Art Direction / Scene Prompt'),
          React.createElement('textarea', { rows: 3, value: prompt, onChange: (e: any) => setPrompt(e.target.value), placeholder: 'e.g., Golden hour terrace in Accra, warm editorial lighting, sharp fabric detail', className: 'w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-sm' })
        ),
        React.createElement('button', { onClick: runJob, disabled: loading, className: 'w-full px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm transition disabled:opacity-50' }, btnLabel),
        results.length > 0 &&
          React.createElement(
            'div',
            { className: 'pt-4 border-t border-neutral-800 space-y-3' },
            React.createElement('h3', { className: 'text-sm font-semibold text-neutral-300' }, 'Generated Assets & Visual QA'),
            results.map((r, i) =>
              React.createElement(
                'div',
                { key: i, className: 'bg-neutral-950 p-4 rounded-xl border border-neutral-800 flex flex-col md:flex-row gap-4' },
                React.createElement('img', { src: r.outputUrl, alt: 'Studio output', className: 'w-36 h-36 object-cover rounded-lg' }),
                React.createElement(
                  'div',
                  { className: 'space-y-1 text-xs' },
                  React.createElement('div', { className: 'font-bold text-amber-400' }, `SKU: ${r.sku} | QA Score: ${(Number(r.qa?.score || 0.85) * 100).toFixed(0)}%`),
                  React.createElement('p', { className: 'text-neutral-400' }, r.qa?.notes)
                )
              )
            )
          )
      )
    )
  );
}
