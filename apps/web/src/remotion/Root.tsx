import React from 'react';
import { Composition } from 'remotion';
import { ExacdAdComposition } from '../components/studio/ExacdAdComposition';

export const RemotionRoot: React.FC = () => {
  return React.createElement(Composition, {
    id: 'ExacdAd',
    component: ExacdAdComposition as React.ComponentType<any>,
    durationInFrames: 150,
    fps: 30,
    width: 540,
    height: 960,
    defaultProps: {
      mediaUrl: '',
      title: 'Exotic-Africa Bespoke Piece',
      priceGHS: '1850',
      priceUSD: '130',
      archetype: 'BESPOKE_MTO',
      ctaText: 'SHOP NOW • EX-ACD ACCRA',
      theme: 'ACCRA_GOLD',
    },
  });
};
