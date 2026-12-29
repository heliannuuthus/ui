import { Button, Segmented } from '@heliannuuthus/ui';
import {
  CircleDot,
  Compass,
  Hexagon,
  Pause,
  Play,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { MorphShape } from './liquid-morph';
import { LiquidMorphFrame } from './with-ui';

const SHAPES: Record<MorphShape, { en: string; icon: ReactNode; zh: string }> =
  {
    circle: {
      en: 'Circle',
      icon: <CircleDot className="size-6" strokeWidth={1.8} />,
      zh: '正圆',
    },
    squircle: {
      en: 'Squircle',
      icon: <Sparkles className="size-6" strokeWidth={1.8} />,
      zh: '超椭圆',
    },
    hexagon: {
      en: 'Hexagon',
      icon: <Hexagon className="size-6" strokeWidth={1.8} />,
      zh: '六边形',
    },
    diamond: {
      en: 'Diamond',
      icon: <Compass className="size-6" strokeWidth={1.8} />,
      zh: '菱形',
    },
    shield: {
      en: 'Shield',
      icon: <Shield className="size-6" strokeWidth={1.8} />,
      zh: '盾形',
    },
  };

export const LiquidMorphPlayground = ({
  locale = 'zh',
}: {
  locale?: 'en' | 'zh';
}) => {
  const [shape, setShape] = useState<MorphShape>('squircle');
  const [paused, setPaused] = useState(false);
  const current = SHAPES[shape];

  return (
    <div className="motion-playground">
      <div className="motion-playground-canvas">
        <LiquidMorphFrame
          shape={shape}
          size={68}
          paused={paused}
          icon={current.icon}
          label={locale === 'zh' ? '正在同步数据' : 'Syncing data'}
          description={
            locale === 'zh'
              ? '96 点毛细波轮廓在液态与几何形态间循环凝结'
              : '96-point capillary contour cycling between liquid and geometry'
          }
        />
      </div>

      <div className="motion-playground-bar">
        <Segmented
          size="sm"
          value={shape}
          onChange={(next) => setShape(next as MorphShape)}
          options={(Object.keys(SHAPES) as MorphShape[]).map((key) => ({
            label: locale === 'zh' ? SHAPES[key].zh : SHAPES[key].en,
            value: key,
          }))}
        />
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          {paused
            ? locale === 'zh'
              ? '继续'
              : 'Resume'
            : locale === 'zh'
              ? '凝结态'
              : 'Freeze'}
        </Button>
      </div>
    </div>
  );
};
