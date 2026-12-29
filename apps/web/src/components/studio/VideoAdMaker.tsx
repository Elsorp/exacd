'use client';
import React, { useState } from 'react';
import { Player } from '@remotion/player';
import { ExacdAdComposition } from './ExacdAdComposition';
import type { Product } from '../../app/types';

interface VideoAdMakerProps {
  mediaUrl: string;
  selectedProduct?: Product;
}

export function VideoAdMaker({ mediaUrl, selectedProduct }: VideoAdMakerProps) {
  const [format, setFormat] = useState<'TIKTOK_9_16' | 'META_1_1' | 'YOUTUBE_16_9'>('TIKTOK_9_16');
  const [theme, setTheme] = useState<'ACCRA_GOLD' | 'RUNWAY_NOIR' | 'KENTE_ROYAL'>('ACCRA_GOLD');
  const [ctaText, setCtaText] = useState('SHOP NOW • EX-ACD ACCRA');
  const [customTitle, setCustomTitle] = useState('');
  const [customGHS, setCustomGHS] = useState('');
  const [customUSD, setCustomUSD] = useState('');
  const [rendering, setRendering] = useState(false);
  const [mp4Url, setMp4Url] = useState('');

  const dims =
    format === 'TIKTOK_9_16'
      ? { width: 540, height: 960, boxClass: 'w-[270px] h-[480px]' }
      : format === 'META_1_1'
      ? { width: 720, height: 720, boxClass: 'w-[340px] h-[340px]' }
      : { width: 960, height: 540, boxClass: 'w-[440px] h-[248px]' };

  const title = customTitle || selectedProduct?.title || 'Royal Bonwire Kente Ensemble';
  const priceGHS = customGHS || selectedProduct?.basePriceGHS || '1850';
  const priceUSD = customUSD || selectedProduct?.basePriceUSD || '130';
  const archetype = selectedProduct?.archetype || 'BESPOKE_MTO';

  const renderMp4 = async () => {
    setRendering(true);
    setMp4Url('');
    try {
      const res = await fetch('/api/studio/render-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputProps: { mediaUrl, title, priceGHS, priceUSD, archetype, ctaText, theme },
          width: dims.width,
          height: dims.height,
        }),
      });
      const data = await res.json();
      if (data.videoUrl) setMp4Url(data.videoUrl);
    } finally {
      setRendering(false);
    }
  };

  return React.createElement(
    'div',
    { className: 'bg-neutral-950 border border-amber-500/30 rounded-2xl p-5 space-y-4' },
    React.createElement(
      'div',
      { className: 'flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3' },
      React.createElement(
        'div',
        null,
        React.createElement('h4', { className: 'text-sm font-bold text-amber-400' }, 'Remotion Video Ad Studio'),
        React.createElement('p', { className: 'text-[11px] text-neutral-400' }, 'Live GHS/USD Price & CTA Overlay Composer')
      ),
      React.createElement(
        'div',
        { className: 'flex gap-1.5' },
        (['TIKTOK_9_16', 'META_1_1', 'YOUTUBE_16_9'] as const).map((f) =>
          React.createElement(
            'button',
            {
              key: f,
              type: 'button',
              onClick: () => setFormat(f),
              className: `px-2.5 py-1 text-[11px] rounded-lg transition ${
                format === f ? 'bg-amber-500 text-black font-bold' : 'bg-neutral-900 text-neutral-300'
              }`,
            },
            f === 'TIKTOK_9_16' ? 'TikTok / Reels 9:16' : f === 'META_1_1' ? 'Meta Feed 1:1' : 'YouTube 16:9'
          )
        )
      )
    ),
    React.createElement(
      'div',
      { className: 'grid md:grid-cols-12 gap-5 items-center' },
      React.createElement(
        'div',
        { className: 'md:col-span-6 flex justify-center bg-black/60 rounded-xl p-3 border border-neutral-900' },
        React.createElement(
          'div',
          { className: `${dims.boxClass} rounded-xl overflow-hidden shadow-2xl border border-neutral-800` },
          React.createElement(Player, {
            component: ExacdAdComposition as React.ComponentType<any>,
            inputProps: { mediaUrl, title, priceGHS, priceUSD, archetype, ctaText, theme },
            durationInFrames: 150,
            compositionWidth: dims.width,
            compositionHeight: dims.height,
            fps: 30,
            loop: true,
            controls: true,
            style: { width: '100%', height: '100%' },
          })
        )
      ),
      React.createElement(
        'div',
        { className: 'md:col-span-6 space-y-3 text-xs' },
        React.createElement(
          'div',
          null,
          React.createElement('label', { className: 'block text-neutral-400 mb-1' }, 'Ad Headline'),
          React.createElement('input', {
            value: customTitle,
            onChange: (e: any) => setCustomTitle(e.target.value),
            placeholder: selectedProduct?.title || 'Royal Bonwire Kente Ensemble',
            className: 'w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white',
          })
        ),
        React.createElement(
          'div',
          { className: 'grid grid-cols-2 gap-2' },
          React.createElement(
            'div',
            null,
            React.createElement('label', { className: 'block text-neutral-400 mb-1' }, 'Price (GHS)'),
            React.createElement('input', {
              value: customGHS,
              onChange: (e: any) => setCustomGHS(e.target.value),
              placeholder: selectedProduct?.basePriceGHS || '1850',
              className: 'w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white',
            })
          ),
          React.createElement(
            'div',
            null,
            React.createElement('label', { className: 'block text-neutral-400 mb-1' }, 'Price (USD)'),
            React.createElement('input', {
              value: customUSD,
              onChange: (e: any) => setCustomUSD(e.target.value),
              placeholder: selectedProduct?.basePriceUSD || '130',
              className: 'w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white',
            })
          )
        ),
        React.createElement(
          'div',
          null,
          React.createElement('label', { className: 'block text-neutral-400 mb-1' }, 'Call-to-Action Banner'),
          React.createElement('input', {
            value: ctaText,
            onChange: (e: any) => setCtaText(e.target.value),
            className: 'w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white',
          })
        ),
        React.createElement(
          'div',
          null,
          React.createElement('label', { className: 'block text-neutral-400 mb-1' }, 'Color Theme'),
          React.createElement(
            'select',
            {
              value: theme,
              onChange: (e: any) => setTheme(e.target.value),
              className: 'w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-white',
            },
            React.createElement('option', { value: 'ACCRA_GOLD' }, 'Accra Gold (Signature)'),
            React.createElement('option', { value: 'KENTE_ROYAL' }, 'Kente Emerald & Noir'),
            React.createElement('option', { value: 'RUNWAY_NOIR' }, 'Monochrome Runway White')
          )
        ),
        React.createElement('button', { type: 'button', onClick: renderMp4, disabled: rendering || !mediaUrl, className: 'w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider transition disabled:opacity-50' }, rendering ? 'Rendering H.264 MP4 on Server...' : 'Export Downloadable MP4 Ad'),
        mp4Url && React.createElement('a', { href: mp4Url, download: true, className: 'block text-center py-2 px-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs' }, 'Download Rendered MP4 Video')
      )
    )
  );
}
