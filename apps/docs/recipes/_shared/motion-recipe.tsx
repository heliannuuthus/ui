import { Button, Card, Segmented } from '@heliannuuthus/ui';
import { useLocation } from '@rspress/core/runtime';
import { Check, Sparkles } from 'lucide-react';
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react';
import './motion-recipe.css';

type Locale = 'en' | 'zh';

export interface MotionRecipeFile {
  id: string;
  label: string;
  lang: string;
  path: string;
}

interface MotionRecipeProps {
  aiNotes: readonly string[];
  children?: ReactNode;
  description: string;
  files: readonly MotionRecipeFile[];
  preview: ReactNode;
  primitives: readonly string[];
  title: string;
}

const extractText = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (!isValidElement<{ children?: ReactNode }>(node)) return '';
  return extractText(node.props.children);
};

export const MotionRecipe = ({
  aiNotes,
  children,
  description,
  files,
  preview,
  primitives,
  title,
}: MotionRecipeProps) => {
  const { pathname } = useLocation();
  const locale: Locale = pathname.startsWith('/en/') ? 'en' : 'zh';
  const [activeTab, setActiveTab] = useState<string>('preview');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const codeNodes = useMemo(
    () => Children.toArray(children).filter(isValidElement) as ReactElement[],
    [children]
  );

  useEffect(() => {
    if (!copiedPrompt) return;
    const timer = window.setTimeout(() => setCopiedPrompt(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copiedPrompt]);

  const buildAiPrompt = () => {
    const sections = files.map((file, index) => {
      const code = extractText(codeNodes[index]).trim();
      return `### ${file.path}\n\n\`\`\`${file.lang}\n${code}\n\`\`\``;
    });

    if (locale === 'zh') {
      return [
        `# 动效配方：${title}`,
        '',
        description,
        '',
        '## 底层依赖（@heliannuuthus/ui）',
        primitives.map((item) => `- \`${item}\``).join('\n'),
        '',
        '## 实现约束与定制指南',
        aiNotes.map((note) => `- ${note}`).join('\n'),
        '',
        '## 完整自包含源码',
        ...sections,
      ].join('\n\n');
    }

    return [
      `# Motion Recipe: ${title}`,
      '',
      description,
      '',
      '## Underlying @heliannuuthus/ui primitives & tokens',
      primitives.map((item) => `- \`${item}\``).join('\n'),
      '',
      '## Implementation guardrails & customization notes',
      aiNotes.map((note) => `- ${note}`).join('\n'),
      '',
      '## Self-contained source files',
      ...sections,
    ].join('\n\n');
  };

  const copyForAi = async () => {
    await navigator.clipboard.writeText(buildAiPrompt());
    setCopiedPrompt(true);
  };

  const activeFileIndex = files.findIndex((file) => file.id === activeTab);

  return (
    <Card
      className="motion-recipe-card"
      classes={{ content: 'motion-recipe-content' }}
      variant="outline"
    >
      <div className="motion-recipe-toolbar">
        <div className="motion-recipe-tabs">
          <Segmented
            aria-label={locale === 'zh' ? '切换预览与源码' : 'Switch view'}
            size="sm"
            value={activeTab}
            onChange={(next) => setActiveTab(String(next))}
            options={[
              {
                label: locale === 'zh' ? '预览' : 'Preview',
                value: 'preview',
              },
              ...files.map((file) => ({
                label: file.label,
                value: file.id,
              })),
            ]}
          />
        </div>

        <Button
          className="motion-recipe-ai-button"
          onClick={() => void copyForAi()}
          size="sm"
          variant="outline"
        >
          {copiedPrompt ? (
            <Check aria-hidden="true" />
          ) : (
            <Sparkles aria-hidden="true" />
          )}
          {copiedPrompt
            ? locale === 'zh'
              ? '已复制'
              : 'Copied'
            : locale === 'zh'
              ? '复制给 AI'
              : 'Copy for AI'}
        </Button>
      </div>

      {activeTab === 'preview' ? (
        <div
          aria-label={locale === 'zh' ? '实时预览' : 'Live preview'}
          className="motion-recipe-stage"
        >
          {preview}
        </div>
      ) : (
        <div className="motion-recipe-code-pane">
          {activeFileIndex >= 0 ? (codeNodes[activeFileIndex] ?? null) : null}
        </div>
      )}
    </Card>
  );
};
