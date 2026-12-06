import React, { useEffect, useState } from 'react';
import { ArrowRight, Cog } from 'lucide-react';

interface SplashScreenProps {
  onEnter: () => void;
}

const SPLASH_DURATION_MS = 5000;

export function SplashScreen({ onEnter }: SplashScreenProps) {
  const [imgError, setImgError] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? 2500 : SPLASH_DURATION_MS;
    const start = performance.now();

    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      setProgress(ratio);
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        onEnter();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onEnter]);

  return (
    <div
      data-testid="splash-screen"
      className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col items-center justify-center px-6 py-10"
    >
      <div className="w-full max-w-md flex flex-col items-center text-center space-y-7">
        {/* App Emblem Icon */}
        <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center">
          {!imgError ? (
            <img
              src="/src/assets/images/mecanicapro_app_icon_1796523762741.jpg"
              alt="Ícono oficial de MecánicaPro Studio"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <Cog className="w-16 h-16 text-amber-500" />
          )}
        </div>

        {/* Brand Identity */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
            MecánicaPro Studio
          </h1>
          <p className="text-sm text-slate-400">
            Ingeniería Mecánica · Mecánica Automotriz · Libros y Tutoriales
          </p>
        </div>

        {/* Smooth Compositor Progress Bar */}
        <div className="w-full max-w-xs space-y-2">
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 origin-left"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
          <p className="text-xs font-mono tabular-nums text-slate-400">
            Preparando módulos de cálculo y diagnóstico · {Math.round(progress * 100)}%
          </p>
        </div>

        {/* Immediate Entry Action */}
        <button
          type="button"
          onClick={onEnter}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          <span>Ingresar ahora</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
