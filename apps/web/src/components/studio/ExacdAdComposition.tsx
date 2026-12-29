'use client';
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface ExacdAdProps {
  mediaUrl: string;
  title: string;
  priceGHS: string;
  priceUSD: string;
  archetype: string;
  ctaText: string;
  theme: 'ACCRA_GOLD' | 'RUNWAY_NOIR' | 'KENTE_ROYAL';
}

export const ExacdAdComposition: React.FC<ExacdAdProps> = ({
  mediaUrl,
  title,
  priceGHS,
  priceUSD,
  archetype,
  ctaText,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12], { extrapolateRight: 'clamp' });
  const badgeSlide = spring({ frame, fps, config: { damping: 14 } });
  const titleSlide = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15 } });
  const ctaPulse = 1 + 0.04 * Math.sin((frame / fps) * Math.PI * 2);

  const accent =
    theme === 'KENTE_ROYAL' ? '#10b981' : theme === 'RUNWAY_NOIR' ? '#ffffff' : '#f59e0b';

  return React.createElement(
    AbsoluteFill,
    { style: { backgroundColor: '#0a0908', fontFamily: 'sans-serif', overflow: 'hidden' } },
    mediaUrl &&
      React.createElement(Img, {
        src: mediaUrl,
        style: {
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${zoom})`,
        },
      }),
    React.createElement(AbsoluteFill, {
      style: {
        background: 'linear-gradient(180deg, rgba(10,9,8,0.65) 0%, rgba(10,9,8,0.1) 45%, rgba(10,9,8,0.92) 100%)',
      },
    }),
    React.createElement(
      'div',
      {
        style: {
          position: 'absolute',
          top: 44,
          left: 36,
          right: 36,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: badgeSlide,
          transform: `translateY(${(1 - badgeSlide) * -20}px)`,
        },
      },
      React.createElement(
        'span',
        {
          style: {
            backgroundColor: 'rgba(10,9,8,0.8)',
            border: `1px solid ${accent}`,
            color: accent,
            padding: '8px 16px',
            borderRadius: 999,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: '0.2em',
          },
        },
        'EX-ACD ACCRA'
      ),
      React.createElement(
        'span',
        {
          style: {
            color: '#e5e5e5',
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
          },
        },
        archetype.replace('_', ' ')
      )
    ),
    React.createElement(
      'div',
      {
        style: {
          position: 'absolute',
          bottom: 56,
          left: 36,
          right: 36,
          opacity: titleSlide,
          transform: `translateY(${(1 - titleSlide) * 30}px)`,
        },
      },
      React.createElement(
        'div',
        {
          style: {
            color: '#ffffff',
            fontSize: 42,
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: 14,
          },
        },
        title || 'Exotic-Africa Bespoke Piece'
      ),
      React.createElement(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 24,
          },
        },
        React.createElement(
          'span',
          {
            style: {
              backgroundColor: 'rgba(245, 158, 11, 0.2)',
              border: '1px solid rgba(245, 158, 11, 0.5)',
              color: '#fcd34d',
              padding: '8px 16px',
              borderRadius: 12,
              fontSize: 22,
              fontWeight: 700,
            },
          },
          `₵${Number(priceGHS || 0).toLocaleString()} GHS`
        ),
        React.createElement(
          'span',
          {
            style: {
              color: '#d4d4d8',
              fontSize: 20,
              fontWeight: 600,
            },
          },
          `/ $${Number(priceUSD || 0).toLocaleString()} USD`
        )
      ),
      React.createElement(
        'div',
        {
          style: {
            backgroundColor: accent,
            color: '#0a0908',
            textAlign: 'center',
            padding: '18px 24px',
            borderRadius: 16,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            transform: `scale(${ctaPulse})`,
          },
        },
        ctaText || 'SHOP NOW • EX-ACD.COM'
      )
    )
  );
};
