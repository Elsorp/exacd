'use client';
import React, { useState } from 'react';
import type { Product, Currency } from '../../app/types';

interface VirtualFittingModalProps {
  product: Product | null;
  currency: Currency;
  onClose: () => void;
  onAddToBag: (p: Product) => void;
}

export function VirtualFittingModal({
  product,
  currency,
  onClose,
  onAddToBag,
}: VirtualFittingModalProps) {
  const [photoUrl, setPhotoUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!product) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setErrorMsg('');
      }
    };
    reader.readAsDataURL(file);
  };

  const runTryOn = async () => {
    if (!product.imageUrl) {
      setErrorMsg('This catalog piece does not have a studio garment photo yet.');
      return;
    }
    if (!photoUrl) {
      setErrorMsg('Upload a clear full-body or portrait photo, or paste an image URL.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/studio/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'VIRTUAL_FITTING',
          items: [{ inputUrl: product.imageUrl, sku: product.variants[0]?.sku || product.title }],
          prompt: `${product.title} virtual fitting room preview`,
          config: { modelImageUrl: photoUrl },
        }),
      });
      const data = await res.json();
      if (data.results?.[0]?.outputUrl) {
        setResultUrl(data.results[0].outputUrl);
      } else {
        setErrorMsg(data.error || 'Could not generate try-on preview. Please check API keys.');
      }
    } catch {
      setErrorMsg('Network error connecting to Ex-ACD Virtual Fitting Room.');
    } finally {
      setLoading(false);
    }
  };

  const priceText =
    currency === 'GHS'
      ? `₵${Number(product.basePriceGHS).toLocaleString()}`
      : `$${Number(product.basePriceUSD).toLocaleString()}`;

  return React.createElement(
    'div',
    {
      className: 'fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4',
      onClick: onClose,
    },
    React.createElement(
      'div',
      {
        className:
          'bg-[#14110E] border border-amber-500/35 rounded-2xl max-w-2xl w-full p-6 space-y-5 text-white shadow-2xl max-h-[90vh] overflow-y-auto',
        onClick: (e: any) => e.stopPropagation(),
      },
      React.createElement(
        'div',
        { className: 'flex items-start justify-between gap-4 border-b border-zinc-800 pb-4' },
        React.createElement(
          'div',
          null,
          React.createElement(
            'span',
            { className: 'text-[10px] font-mono uppercase tracking-[0.3em] text-amber-400' },
            'EX-ACD Digital Fitting Room'
          ),
          React.createElement('h3', { className: 'text-xl font-bold mt-0.5' }, product.title),
          React.createElement('p', { className: 'text-xs text-amber-300 font-semibold mt-0.5' }, priceText)
        ),
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: onClose,
            className: 'text-xs text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800',
          },
          'Close'
        )
      ),
      React.createElement(
        'div',
        { className: 'grid md:grid-cols-2 gap-4' },
        React.createElement(
          'div',
          { className: 'space-y-2' },
          React.createElement('div', { className: 'text-[11px] font-semibold text-zinc-300' }, '1. Selected Piece'),
          product.imageUrl
            ? React.createElement('img', {
                src: product.imageUrl,
                alt: product.title,
                className: 'w-full h-56 object-cover rounded-xl border border-zinc-800',
              })
            : React.createElement(
                'div',
                {
                  className:
                    'w-full h-56 rounded-xl border border-zinc-800 bg-zinc-950 flex items-center justify-center text-xs text-zinc-500',
                },
                'No garment preview image'
              )
        ),
        React.createElement(
          'div',
          { className: 'space-y-2' },
          React.createElement(
            'div',
            { className: 'text-[11px] font-semibold text-zinc-300' },
            resultUrl ? '2. Your Fitting Room Look' : '2. Upload Your Photo'
          ),
          resultUrl
            ? React.createElement('img', {
                src: resultUrl,
                alt: 'Virtual Try-On Result',
                className: 'w-full h-56 object-cover rounded-xl border border-amber-500/50',
              })
            : photoUrl
            ? React.createElement('img', {
                src: photoUrl,
                alt: 'Uploaded portrait',
                className: 'w-full h-56 object-cover rounded-xl border border-zinc-800',
              })
            : React.createElement(
                'label',
                {
                  className:
                    'w-full h-56 rounded-xl border border-dashed border-amber-500/40 bg-zinc-950/70 hover:bg-zinc-900/70 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition',
                },
                React.createElement('span', { className: 'text-xs font-bold text-amber-400' }, 'Click to Upload Selfie / Portrait'),
                React.createElement('span', { className: 'text-[10px] text-zinc-400 mt-1' }, 'JPG or PNG • Clear front-facing lighting'),
                React.createElement('input', { type: 'file', accept: 'image/*', onChange: handleFileUpload, className: 'hidden' })
              )
        )
      ),
      React.createElement(
        'div',
        null,
        React.createElement(
          'label',
          { className: 'block text-[11px] text-zinc-400 mb-1' },
          'Or Paste Your Photo URL'
        ),
        React.createElement('input', {
          type: 'url',
          value: photoUrl.startsWith('data:') ? '' : photoUrl,
          onChange: (e: any) => {
            setPhotoUrl(e.target.value);
            setResultUrl('');
          },
          placeholder: 'https://... portrait.jpg',
          className: 'w-full bg-[#12100E] border border-zinc-800 rounded-xl p-2.5 text-xs text-white',
        })
      ),
      errorMsg && React.createElement('p', { className: 'text-xs text-rose-400' }, errorMsg),
      React.createElement(
        'div',
        { className: 'flex flex-col sm:flex-row gap-3 pt-2' },
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: runTryOn,
            disabled: loading,
            className:
              'flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition disabled:opacity-50',
          },
          loading ? 'Dressing You in EX-ACD...' : resultUrl ? 'Regenerate Try-On' : 'Generate Virtual Try-On'
        ),
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: () => {
              onAddToBag(product);
              onClose();
            },
            className:
              'flex-1 bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-amber-300 font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition',
          },
          '+ Add to Atelier Bag'
        )
      )
    )
  );
}
