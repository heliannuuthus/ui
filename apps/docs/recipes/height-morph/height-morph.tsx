'use client';

import { cn } from '@heliannuuthus/ui';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface HeightMorphProps {
  /** Active content key; changing it triggers the blur-bridged content swap. */
  activeKey: string;
  /** Blur radius in px during content crossfade (default: 4). */
  blur?: number;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  /** Critically damped spring duration in seconds (default: 0.36). */
  duration?: number;
}

const useMeasuredHeight = () => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      const next = Math.ceil(node.getBoundingClientRect().height);
      if (next > 0) setHeight(next);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { height, ref };
};

/**
 * Pure container height-morphing motion primitive:
 * - Measures inner content via ResizeObserver.
 * - Expands and contracts smoothly with a critically damped spring (bounce: 0).
 * - Bridges state swaps with AnimatePresence popLayout + subtle blur crossfade.
 * Drop into any @heliannuuthus/ui container (Card, Drawer, Popover, Accordion).
 */
export const HeightMorph = ({
  activeKey,
  blur = 4,
  children,
  className,
  contentClassName,
  duration = 0.36,
}: HeightMorphProps) => {
  const reducedMotion = useReducedMotion();
  const { height, ref } = useMeasuredHeight();

  return (
    <motion.div
      className={cn('w-full overflow-hidden', className)}
      initial={false}
      animate={reducedMotion || height == null ? undefined : { height }}
      transition={{
        bounce: 0,
        duration,
        type: 'spring',
      }}
    >
      <div className={cn('relative w-full', contentClassName)} ref={ref}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={activeKey}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { filter: `blur(${blur}px)`, opacity: 0, scale: 0.985, y: 8 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { filter: 'blur(0px)', opacity: 1, scale: 1, y: 0 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { filter: `blur(${blur}px)`, opacity: 0, scale: 0.985, y: -8 }
            }
            transition={
              reducedMotion
                ? { duration: 0.12 }
                : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
            }
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
