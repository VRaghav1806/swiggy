import { useEffect, useState } from 'react';
import BrandMark from './BrandMark';

const PRELOAD_IMAGES = [
  '/media/hero-thali.jpg',
  '/media/dishes/thali.jpg',
  '/media/dishes/dosa.jpg',
  '/media/dishes/biryani.jpg',
  '/media/dishes/chai.jpg',
  '/media/logos/iitb.png',
  '/media/logos/iitm.png',
  '/media/logos/vit.png',
  '/media/logos/bits.png',
];

const PRELOAD_VIDEO = '/media/login-showcase.mp4';
const MIN_DISPLAY_MS = 650;
const MAX_WAIT_MS = 2600;

export default function AppSplashLoader({ onDone }) {
  const [progress, setProgress] = useState(8);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const startedAt = Date.now();
    const totalAssets = PRELOAD_IMAGES.length + 1;
    let loadedCount = 0;

    const finish = () => {
      if (cancelled) return;
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
      setProgress(100);
      setTimeout(() => {
        if (cancelled) return;
        setFading(true);
        setTimeout(() => {
          if (!cancelled && onDone) onDone();
        }, 320);
      }, remaining);
    };

    const bump = () => {
      if (cancelled) return;
      loadedCount += 1;
      const pct = Math.min(98, Math.round((loadedCount / totalAssets) * 100));
      setProgress((prev) => Math.max(prev, pct));
      if (loadedCount >= totalAssets) {
        finish();
      }
    };

    // Preload critical images
    PRELOAD_IMAGES.forEach((src) => {
      const img = new Image();
      img.onload = bump;
      img.onerror = bump;
      img.src = src;
    });

    // Warm up Login showcase video buffer
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    let videoDone = false;
    const markVideoDone = () => {
      if (videoDone) return;
      videoDone = true;
      bump();
    };
    video.onloadeddata = markVideoDone;
    video.oncanplay = markVideoDone;
    video.onerror = markVideoDone;
    video.src = PRELOAD_VIDEO;
    video.load();

    // Safety ceiling so slow networks never stall entry to Login
    const maxTimer = setTimeout(finish, MAX_WAIT_MS);

    return () => {
      cancelled = true;
      clearTimeout(maxTimer);
      video.src = '';
    };
  }, [onDone]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Swiggy BreakSure"
      className={`fixed inset-0 z-50 bg-[#FAF8F5] flex flex-col items-center justify-center px-6 transition-all duration-300 ease-out ${
        fading ? 'opacity-0 scale-[1.01] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6 w-full max-w-xs text-center">
        {/* BrandMark Emblem with Sleek Rotating Orange Spinner Ring */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-1 rounded-2xl bg-[#FC8019]/15 animate-pulse-soft"
          />
          <svg
            className="absolute inset-0 w-24 h-24 animate-spin"
            style={{ animationDuration: '1.35s' }}
            viewBox="0 0 96 96"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="48" cy="48" r="44" stroke="#FED7AA" strokeWidth="3" />
            <path
              d="M48 4a44 44 0 0 1 44 44"
              stroke="#EA580C"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
          <BrandMark className="relative w-14 h-14 rounded-2xl shadow-[0_8px_24px_-6px_rgba(234,88,12,0.40)]" />
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-1.5">
          <div className="font-display text-2xl font-extrabold tracking-tight text-zinc-900">
            Swiggy <span className="text-[#EA580C]">BreakSure</span>
          </div>
          <p className="text-xs font-medium text-zinc-500">
            Preparing campus menus &amp; media...
          </p>
        </div>

        {/* Smooth Progress Bar */}
        <div className="w-full space-y-2">
          <div className="h-1.5 w-full rounded-full bg-orange-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#EA580C] transition-all duration-200 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="font-mono text-[11px] font-semibold text-zinc-500">
            {progress}%
          </div>
        </div>

        {/* Subtle Campus Logo Trust Row */}
        <div className="flex items-center justify-center gap-3 pt-1 opacity-75">
          {[
            { src: '/media/logos/iitb.png', alt: 'IIT Bombay' },
            { src: '/media/logos/iitm.png', alt: 'IIT Madras' },
            { src: '/media/logos/vit.png', alt: 'VIT Vellore' },
            { src: '/media/logos/bits.png', alt: 'BITS Pilani' },
          ].map((logo) => (
            <img
              key={logo.alt}
              src={logo.src}
              alt={logo.alt}
              className="w-7 h-7 object-contain bg-white rounded-lg p-1 border border-stone-200/80"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
