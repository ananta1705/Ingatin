'use client';

import type { CSSProperties } from 'react';

interface ConfettiBurstProps {
  visible: boolean;
  xpAmount: number | null;
}

const PARTICLES = [
  { tx: '-55px', ty: '-68px', rot: '-140deg', color: '#F5A524' },
  { tx: '-28px', ty: '-82px', rot: '110deg', color: '#3FA34D' },
  { tx: '0px', ty: '-92px', rot: '-80deg', color: '#1F6FD1' },
  { tx: '30px', ty: '-84px', rot: '140deg', color: '#E5484D' },
  { tx: '58px', ty: '-66px', rot: '-120deg', color: '#F5A524' },
  { tx: '-42px', ty: '-45px', rot: '90deg', color: '#E4DBFF' },
  { tx: '44px', ty: '-46px', rot: '-90deg', color: '#CFEBF6' },
];

export function ConfettiBurst({ visible, xpAmount }: ConfettiBurstProps) {
  if (!visible) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center"
    >
      <div className="relative flex items-center justify-center">
        {PARTICLES.map((p, index) => (
          <span
            key={index}
            style={
              {
                '--tx': p.tx,
                '--ty': p.ty,
                '--rot': p.rot,
                backgroundColor: p.color,
              } as CSSProperties
            }
            className="animate-confetti absolute h-3 w-3 rounded-sm"
          />
        ))}
        {xpAmount && xpAmount > 0 ? (
          <span className="animate-fade-up rounded-full border-2 border-white bg-[#3FA34D] px-4 py-1.5 font-display text-sm font-semibold text-white shadow-lg">
            +{xpAmount} XP
          </span>
        ) : null}
      </div>
    </div>
  );
}
