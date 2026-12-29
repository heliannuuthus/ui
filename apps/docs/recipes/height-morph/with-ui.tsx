import {
  Button,
  Card,
  Spinner,
  Stack,
  Tag,
  Typography,
} from '@heliannuuthus/ui';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { HeightMorph } from './height-morph';
import './with-ui.css';

export type HeightMorphDemoMode = 'done' | 'error' | 'loading';

export interface HeightMorphCardExampleProps {
  locale?: 'en' | 'zh';
  mode?: HeightMorphDemoMode;
  onModeChange?: (mode: HeightMorphDemoMode) => void;
  scope?: 'container' | 'viewport';
  surface?: 'card' | 'plain';
}

const ACCENT_BY_MODE: Record<HeightMorphDemoMode, string> = {
  done: 'var(--success)',
  error: 'var(--destructive)',
  loading: 'var(--primary)',
};

/**
 * Usage example: wrap three states with noticeably different heights inside a
 * mounted @heliannuuthus/ui Card so it expands and contracts smoothly.
 */
export const HeightMorphCardExample = ({
  locale = 'zh',
  mode = 'loading',
  onModeChange,
  scope = 'viewport',
  surface = 'card',
}: HeightMorphCardExampleProps) => {
  const reducedMotion = useReducedMotion();
  const accent = ACCENT_BY_MODE[mode];

  const content = (
    <HeightMorph
      activeKey={mode}
      contentClassName={surface === 'card' ? 'px-8 py-9' : 'px-2 py-5'}
    >
      {mode === 'loading' ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <Spinner size="lg" className="text-primary" />
          <Typography.Text as="span" size="sm" weight="medium">
            {locale === 'zh' ? '正在检查运行环境…' : 'Checking environment…'}
          </Typography.Text>
        </div>
      ) : mode === 'done' ? (
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-success/12 text-success">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>
          <Typography.Title level={4}>
            {locale === 'zh' ? '环境已就绪' : 'Workspace ready'}
          </Typography.Title>
          <Typography.Text as="p" size="sm" tone="muted" className="mt-2">
            {locale === 'zh'
              ? '所有偏好设置与初始视图已同步完成，可以直接开始使用。'
              : 'All preferences and initial views are synced and ready to use.'}
          </Typography.Text>
          <div className="mt-5">
            <Button onClick={() => onModeChange?.('loading')}>
              {locale === 'zh' ? '进入工作区' : 'Open workspace'}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </div>
          <Typography.Title level={4}>
            {locale === 'zh' ? '暂时无法完成加载' : 'Unable to finish loading'}
          </Typography.Title>
          <Typography.Text as="p" size="sm" tone="muted" className="mt-2">
            {locale === 'zh'
              ? '网络连接暂时中断，部分资源未能按时响应。你可以立即重试，或查看详细状态后返回上一页。'
              : 'The connection was interrupted and some resources did not respond in time. Retry now or return to the previous page.'}
          </Typography.Text>
          <Stack gap={8} justify="center" wrap className="mt-4">
            <Tag type="error">ERR_TIMEOUT · 3.2s</Tag>
            <Tag>retry-budget: 3</Tag>
          </Stack>
          <Stack gap={10} justify="center" wrap className="mt-6">
            <Button onClick={() => onModeChange?.('loading')}>
              <RotateCcw className="size-4" aria-hidden="true" />
              {locale === 'zh' ? '重新尝试' : 'Try again'}
            </Button>
            <Button variant="outline" onClick={() => onModeChange?.('done')}>
              {locale === 'zh' ? '返回上一页' : 'Go back'}
            </Button>
          </Stack>
        </div>
      )}
    </HeightMorph>
  );

  return (
    <div
      className="height-morph-stage"
      data-scope={scope}
      data-surface={surface}
    >
      <div
        aria-hidden="true"
        className="height-morph-glow"
        style={{ backgroundColor: accent }}
      />

      <motion.div
        className="height-morph-frame"
        initial={
          reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 12 }
        }
        animate={
          reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
        }
        transition={
          reducedMotion
            ? { duration: 0.15 }
            : { duration: 0.34, ease: [0.16, 1, 0.3, 1] }
        }
      >
        {surface === 'card' ? (
          <Card className="height-morph-card" classes={{ content: 'p-0' }}>
            {content}
          </Card>
        ) : (
          content
        )}
      </motion.div>
    </div>
  );
};
