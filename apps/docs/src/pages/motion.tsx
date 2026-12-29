import { Button, Card, Input, Tag, Typography } from '@heliannuuthus/ui';
import { Link } from '@rspress/core/theme-original';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { LiquidMorphFrame } from '../../recipes/liquid-morph/with-ui';
import {
  HeightMorphCardExample,
  type HeightMorphDemoMode,
} from '../../recipes/height-morph/with-ui';
import {
  localizedMotionName,
  motionCatalog,
  motionSlug,
  type MotionSlug,
} from '../motion-catalog';
import { motionSearchMetadata } from '../motion-metadata';
import { localPath, useDocsPageLocale } from './page-locale';

const copy = {
  zh: {
    badge: 'AI-Native Open-Code',
    title: '动效',
    description:
      '这里沉淀的是可复用的动效语言、物理模型与 CSS 过渡规范，而非黑盒组件。每条动效都附带底层实现与结合 @heliannuuthus/ui 的示例用法，可直接复制或交给 AI 落地。',
    searchLabel: '搜索动效',
    searchPlaceholder: '搜索动效名称、效果或适用场景…',
    clear: '清除搜索',
    match: (count: number) => `${count} 项动效`,
    emptyTitle: '没有匹配的动效',
    emptyDescription: '换个关键词试试，或清除搜索查看全部动效。',
    open: '查看底层实现与 UI 用法',
  },
  en: {
    badge: 'AI-Native Open-Code',
    title: 'Motion',
    description:
      'Reusable motion physics, curves, and CSS transition rules rather than black-box components. Each entry ships its core motion implementation alongside an @heliannuuthus/ui usage example ready to copy or hand to an AI agent.',
    searchLabel: 'Search motion',
    searchPlaceholder: 'Search by motion name, effect, or scenario…',
    clear: 'Clear search',
    match: (count: number) => `${count} motions`,
    emptyTitle: 'No matching motions',
    emptyDescription:
      'Try another keyword, or clear the search to see all motions.',
    open: 'Inspect motion & UI usage',
  },
} as const;

const motionMeta: Record<
  MotionSlug,
  {
    enDescription: string;
    primitives: readonly string[];
    zhDescription: string;
  }
> = {
  'liquid-morph': {
    primitives: ['SVG 96-pt', 'rAF', 'Typography'],
    zhDescription:
      '96 点等弧长双丝折光毛细波变形动效：在液态流动与任意目标几何轮廓之间无扭转凝结，示例演示结合 UI 构建品牌加载态。',
    enDescription:
      'A 96-point equal-arc-length dual-strand capillary morphing effect that crystallizes smoothly into any silhouette, illustrated with an @heliannuuthus/ui loading usage.',
  },
  'height-morph': {
    primitives: ['motion/react', 'ResizeObserver', 'Card', 'Button'],
    zhDescription:
      '基于 ResizeObserver 与临界阻尼弹簧的容器高度平滑扩张与收缩动效，配合 blur(4px) 内容桥接，可组合到任意 UI 容器中。',
    enDescription:
      'ResizeObserver-driven critically damped spring height expansion and contraction with blur(4px) content crossfade, composable inside any @heliannuuthus/ui container.',
  },
};

const HeightMorphOverviewPreview = ({ locale }: { locale: 'en' | 'zh' }) => {
  const reducedMotion = useReducedMotion();
  const [mode, setMode] = useState<HeightMorphDemoMode>('loading');

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setMode((current) => (current === 'loading' ? 'done' : 'loading'));
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  return (
    <div className="motion-overview-stage motion-overview-stage--flush">
      <HeightMorphCardExample
        locale={locale}
        mode={mode}
        onModeChange={setMode}
        scope="container"
      />
    </div>
  );
};

const MotionLivePreview = ({
  locale,
  slug,
}: {
  locale: 'en' | 'zh';
  slug: MotionSlug;
}) => {
  switch (slug) {
    case 'liquid-morph':
      return (
        <div className="motion-overview-stage">
          <LiquidMorphFrame
            shape="squircle"
            size={64}
            icon={<Sparkles className="size-6" strokeWidth={1.8} />}
            label={locale === 'zh' ? '液态凝结示例' : 'Liquid morph example'}
          />
        </div>
      );
    case 'height-morph':
      return <HeightMorphOverviewPreview locale={locale} />;
  }
};

export const MotionPage = () => {
  const locale = useDocsPageLocale();
  const pageCopy = copy[locale];
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const visibleItems = useMemo(
    () =>
      motionCatalog.filter((name) => {
        if (!normalizedQuery) return true;
        const slug = motionSlug(name);
        const [summary, zhAliases, enAliases] = motionSearchMetadata[slug];
        const meta = motionMeta[slug];
        return [
          name,
          localizedMotionName(name, locale),
          summary,
          meta.zhDescription,
          meta.enDescription,
          ...meta.primitives,
          ...zhAliases,
          ...enAliases,
        ]
          .join(' ')
          .toLocaleLowerCase()
          .includes(normalizedQuery);
      }),
    [locale, normalizedQuery]
  );

  return (
    <div className="docs-marketing-page docs-components-page">
      <section className="components-intro" aria-labelledby="motion-title">
        <div className="components-group-title-row">
          <Typography.Title id="motion-title">
            {pageCopy.title}
          </Typography.Title>
          <Tag>{pageCopy.badge}</Tag>
        </div>
        <Typography.Text as="p" tone="muted">
          {pageCopy.description}
        </Typography.Text>
      </section>

      <section className="components-browser" aria-label={pageCopy.title}>
        <div className="components-search-row">
          <label className="components-search-field">
            <Typography.Text as="span" className="sr-only">
              {pageCopy.searchLabel}
            </Typography.Text>
            <Search aria-hidden="true" />
            <Input
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder={pageCopy.searchPlaceholder}
              value={query}
            />
          </label>
          {query ? (
            <Button onClick={() => setQuery('')} size="sm" variant="ghost">
              <X aria-hidden="true" />
              {pageCopy.clear}
            </Button>
          ) : null}
          <Typography.Text as="p" size="sm" tone="muted">
            {pageCopy.match(visibleItems.length)}
          </Typography.Text>
        </div>

        {visibleItems.length === 0 ? (
          <div className="components-empty">
            <Sparkles aria-hidden="true" />
            <Typography.Title level={2}>{pageCopy.emptyTitle}</Typography.Title>
            <Typography.Text as="p" tone="muted">
              {pageCopy.emptyDescription}
            </Typography.Text>
            <Button onClick={() => setQuery('')} variant="outline">
              {pageCopy.clear}
            </Button>
          </div>
        ) : (
          <div className="motion-overview-list">
            {visibleItems.map((name) => {
              const slug = motionSlug(name);
              const displayName = localizedMotionName(name, locale);
              const meta = motionMeta[slug];

              return (
                <Card
                  className="motion-overview-row"
                  classes={{ content: 'motion-overview-row-content' }}
                  key={name}
                  variant="outline"
                >
                  <MotionLivePreview locale={locale} slug={slug} />
                  <div className="motion-overview-info">
                    <div>
                      <Typography.Title level={2}>
                        {displayName}
                      </Typography.Title>
                      <Typography.Text as="span" size="sm" tone="muted">
                        {locale === 'zh' ? name : slug}
                      </Typography.Text>
                    </div>
                    <Typography.Text as="p" size="sm" tone="muted">
                      {locale === 'zh'
                        ? meta.zhDescription
                        : meta.enDescription}
                    </Typography.Text>
                    <div className="motion-overview-tags">
                      {meta.primitives.map((primitive) => (
                        <Tag key={primitive}>{primitive}</Tag>
                      ))}
                    </div>
                    <div className="motion-overview-action">
                      <Link
                        className="motion-overview-link"
                        href={localPath(locale, `/motion/${slug}`)}
                      >
                        <Typography.Text as="span" size="sm" weight="medium">
                          {pageCopy.open}
                        </Typography.Text>
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
