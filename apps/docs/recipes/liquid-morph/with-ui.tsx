'use client';

import { cn, Typography } from '@heliannuuthus/ui';
import { useEffect, useRef, type ReactNode } from 'react';
import {
  BASE_CYCLE_SPEED,
  INITIAL_MORPH_PATHS,
  computeLiquidMorph,
  type MorphShape,
} from './liquid-morph';

export interface LiquidMorphFrameProps {
  ariaLabel?: string;
  className?: string;
  color?: string;
  description?: ReactNode;
  icon?: ReactNode;
  iconOrigin?: string;
  label?: ReactNode;
  paused?: boolean;
  shape?: MorphShape;
  size?: number;
  speed?: number;
}

/**
 * Example usage: pair the pure `computeLiquidMorph` engine with
 * @heliannuuthus/ui `Typography` and semantic `--primary` tokens to render
 * a loading indicator or brand status emblem.
 */
export const LiquidMorphFrame = ({
  ariaLabel = 'Loading',
  className,
  color,
  description,
  icon,
  iconOrigin = 'center',
  label,
  paused = false,
  shape = 'squircle',
  size = 64,
  speed = 1,
}: LiquidMorphFrameProps) => {
  const mainRef = useRef<SVGPathElement | null>(null);
  const echoRef = useRef<SVGPathElement | null>(null);
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const initial = INITIAL_MORPH_PATHS[shape];
  const cycleSpeed = BASE_CYCLE_SPEED * (speed > 0 ? speed : 1);

  useEffect(() => {
    const applyResting = () => {
      mainRef.current?.setAttribute('d', initial.primary);
      echoRef.current?.setAttribute('d', initial.echo);
      if (iconRef.current) {
        iconRef.current.style.opacity = '1';
        iconRef.current.style.transform = 'scale(1)';
      }
    };

    if (paused) {
      applyResting();
      return;
    }

    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let rafId: number | null = null;
    let phase = 0;
    let lastTs = 0;

    const stop = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      lastTs = 0;
    };

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      phase += dt * cycleSpeed;

      const primary = computeLiquidMorph(shape, phase, 0, 1);
      const echo = computeLiquidMorph(shape, phase, 0.38, 1.07);
      mainRef.current?.setAttribute('d', primary.d);
      echoRef.current?.setAttribute('d', echo.d);

      if (iconRef.current) {
        const solid = Math.max(0, 1 - primary.melt * 1.45);
        const opacity = solid * solid * (3 - 2 * solid);
        const scale = 0.86 + opacity * 0.14;
        iconRef.current.style.opacity = opacity.toFixed(3);
        iconRef.current.style.transform = `scale(${scale.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const sync = () => {
      if (media?.matches) {
        stop();
        applyResting();
        return;
      }
      if (document.hidden) {
        stop();
        return;
      }
      if (rafId === null) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    sync();
    media?.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      stop();
      media?.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [cycleSpeed, initial, paused, shape]);

  return (
    <div
      className={cn(
        'inline-flex flex-col items-center justify-center text-center',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <span
        aria-hidden="true"
        className="relative inline-flex shrink-0 items-center justify-center text-primary"
        style={{ color: color ?? undefined, height: size, width: size }}
      >
        <svg
          className="block size-full overflow-visible"
          width={size}
          height={size}
          viewBox="0 0 256 256"
          fill="none"
          focusable="false"
        >
          <path
            ref={echoRef}
            d={initial.echo}
            stroke="currentColor"
            strokeOpacity={0.26}
            strokeWidth={4.2}
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            ref={mainRef}
            d={initial.primary}
            fill="currentColor"
            fillOpacity={0.045}
            stroke="currentColor"
            strokeWidth={6.8}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>

        {icon != null ? (
          <span
            ref={iconRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-[transform,opacity]"
            style={{ transformOrigin: iconOrigin }}
          >
            {icon}
          </span>
        ) : null}
      </span>

      {label != null ? (
        <Typography.Text as="span" size="sm" weight="medium" className="mt-3.5">
          {label}
        </Typography.Text>
      ) : (
        <span className="sr-only">{ariaLabel}</span>
      )}

      {description != null ? (
        <Typography.Text
          as="span"
          size="sm"
          tone="muted"
          className="mt-1.5 max-w-[260px] text-xs"
        >
          {description}
        </Typography.Text>
      ) : null}
    </div>
  );
};
