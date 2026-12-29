import { Button, Segmented } from '@heliannuuthus/ui';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { HeightMorphCardExample, type HeightMorphDemoMode } from './with-ui';

const ORDER: readonly HeightMorphDemoMode[] = ['loading', 'error', 'done'];

export const HeightMorphPlayground = ({
  locale = 'zh',
}: {
  locale?: 'en' | 'zh';
}) => {
  const reducedMotion = useReducedMotion();
  const [mode, setMode] = useState<HeightMorphDemoMode>('loading');
  const [surface, setSurface] = useState<'card' | 'plain'>('card');
  const [autoPlay, setAutoPlay] = useState(true);
  const [mountKey, setMountKey] = useState(0);

  useEffect(() => {
    if (!autoPlay || reducedMotion) return;
    const timer = window.setInterval(() => {
      setMode((current) => {
        const index = ORDER.indexOf(current);
        return ORDER[(index + 1) % ORDER.length] ?? 'loading';
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [autoPlay, reducedMotion]);

  const selectMode = (next: HeightMorphDemoMode) => {
    setAutoPlay(false);
    setMode(next);
  };

  return (
    <div className="motion-playground">
      <div className="motion-playground-canvas motion-playground-canvas--flush">
        <HeightMorphCardExample
          key={mountKey}
          locale={locale}
          mode={mode}
          onModeChange={selectMode}
          scope="container"
          surface={surface}
        />
      </div>

      <div className="motion-playground-bar">
        <Segmented
          size="sm"
          value={mode}
          onChange={(next) => selectMode(next as HeightMorphDemoMode)}
          options={[
            { label: locale === 'zh' ? '紧凑态' : 'Compact', value: 'loading' },
            { label: locale === 'zh' ? '展开态' : 'Expanded', value: 'error' },
            { label: locale === 'zh' ? '常规态' : 'Default', value: 'done' },
          ]}
        />
        <Segmented
          size="sm"
          value={surface}
          onChange={(next) => setSurface(next as 'card' | 'plain')}
          options={[
            { label: locale === 'zh' ? '卡片容器' : 'Card', value: 'card' },
            { label: locale === 'zh' ? '无边框' : 'Plain', value: 'plain' },
          ]}
        />
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setAutoPlay((value) => !value)}
        >
          {autoPlay ? (
            <Pause aria-hidden="true" />
          ) : (
            <Play aria-hidden="true" />
          )}
          {autoPlay
            ? locale === 'zh'
              ? '暂停演示'
              : 'Pause'
            : locale === 'zh'
              ? '自动切换'
              : 'Auto'}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setMountKey((key) => key + 1)}
        >
          <RotateCcw aria-hidden="true" />
          {locale === 'zh' ? '重播入场' : 'Replay'}
        </Button>
      </div>
    </div>
  );
};
