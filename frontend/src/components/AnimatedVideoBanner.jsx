import { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export default function AnimatedVideoBanner({
  mp4Src,
  videoSrc,
  posterSrc,
  variant = 'card',
  badge,
  caption,
  className = '',
  children,
}) {
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const togglePlayback = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPaused(false);
    } else {
      el.pause();
      setIsPaused(true);
    }
  };

  const isFullbleed = variant === 'fullbleed';
  const sourceUrl = mp4Src || videoSrc;

  return (
    <div
      className={`group relative overflow-hidden bg-zinc-900 ${
        isFullbleed
          ? 'w-full h-full min-h-[380px] lg:min-h-[calc(100vh-4rem)]'
          : 'aspect-video w-full rounded-xl border border-stone-200/90 shadow-[0_8px_24px_-10px_rgba(24,24,27,0.18)]'
      } ${className}`}
    >
      {/* Instant Compressed Poster Image Underneath (Zero Black Flash) */}
      {posterSrc && (
        <img
          src={posterSrc}
          alt={caption || badge || 'BreakSure campus dining'}
          loading={isFullbleed ? 'eager' : 'lazy'}
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover ${
            videoFailed ? 'animate-ken-burns' : 'transition-transform duration-700 ease-out group-hover:scale-[1.02]'
          }`}
        />
      )}

      {/* Smoothly Crossfading Looping Video Layer */}
      {!videoFailed && sourceUrl && (
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload={isFullbleed ? 'auto' : 'metadata'}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.02] ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={sourceUrl} type="video/mp4" />
        </video>
      )}

      {/* Minimal Scrim: keeps the center 65-80% of the video bright and crystal clear */}
      <div
        aria-hidden="true"
        className={
          isFullbleed
            ? 'absolute inset-0 bg-gradient-to-b from-zinc-950/55 via-zinc-950/5 to-zinc-950/85'
            : 'absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent'
        }
      />

      {/* Top Row: Optional Badge (left) & Play/Pause Control (right) */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
        {badge ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-950/60 backdrop-blur-sm border border-white/20 text-[11px] font-semibold text-white shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FC8019] animate-pulse-soft" />
            {badge}
          </span>
        ) : (
          <span />
        )}

        {!videoFailed && videoReady && (
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPaused ? 'Play video' : 'Pause video'}
            title={isPaused ? 'Play' : 'Pause'}
            className="pointer-events-auto inline-flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-950/55 hover:bg-zinc-950/80 text-white/90 hover:text-white border border-white/20 backdrop-blur-sm transition-all duration-150"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 ml-0.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Bottom Content */}
      {isFullbleed ? (
        <div className="relative z-10 h-full min-h-[380px] lg:min-h-[calc(100vh-4rem)] flex flex-col justify-end p-6 sm:p-10 lg:p-12 pt-20 gap-5">
          {children}
        </div>
      ) : (
        (caption || children) && (
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex items-end justify-between gap-2">
            {caption && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-zinc-950/55 backdrop-blur-sm border border-white/15 text-[11px] font-medium text-white/95 tracking-wide">
                {caption}
              </span>
            )}
            {children}
          </div>
        )
      )}

      {/* Subtle 2px Bottom Brand Accent Line */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#FC8019] via-[#EA580C] to-[#FB923C]"
      />
    </div>
  );
}
