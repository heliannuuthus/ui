import type { MotionSlug } from './motion-catalog';

export const motionSearchMetadata = {
  'liquid-morph': [
    '96-point equal-arc-length dual-strand capillary morphing effect with synchronized inner crystallization and an @heliannuuthus/ui loading example.',
    ['液态凝结', '液态变形', '毛细波', '轮廓变形', '加载动效', '动效'],
    [
      'liquid morph',
      'morphing',
      'contour',
      'capillary',
      'loading',
      'motion',
      'ai-native',
    ],
  ],
  'height-morph': [
    'ResizeObserver-driven critically damped spring height expansion and contraction with blur(4px) content crossfade for any @heliannuuthus/ui container.',
    ['高度形变', '平滑扩张', '收缩', '自适应高度', '容器形变', '动效'],
    [
      'height morph',
      'auto height',
      'dynamic height',
      'expand',
      'collapse',
      'spring',
      'motion',
      'ai-native',
    ],
  ],
} satisfies Record<
  MotionSlug,
  readonly [
    summary: string,
    zhAliases: readonly string[],
    enAliases: readonly string[],
  ]
>;
