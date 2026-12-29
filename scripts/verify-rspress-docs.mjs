import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { access, readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docsAppRoot = resolve(packageRoot, 'apps/docs');
const docsRoot = resolve(docsAppRoot, 'docs');

const loadCatalog = async () => {
  const result = await build({
    absWorkingDir: packageRoot,
    bundle: true,
    format: 'esm',
    logLevel: 'silent',
    platform: 'node',
    stdin: {
      contents: `
        export {
          componentCatalog,
          componentSlug,
        } from './apps/docs/src/component-catalog.ts'
        export {
          motionCatalog,
          motionSlug,
        } from './apps/docs/src/motion-catalog.ts'
        export {
          handbookPageSlugs,
        } from './apps/docs/src/handbook-navigation.ts'
      `,
      loader: 'ts',
      resolveDir: packageRoot,
      sourcefile: 'verify-rspress-docs-entry.ts',
    },
    write: false,
  });
  const [output] = result.outputFiles;

  assert.ok(output, 'The Rspress verifier must produce JavaScript.');

  return import(
    `data:text/javascript;base64,${Buffer.from(output.contents).toString('base64')}`
  );
};

const loadSourceLocalizer = async () => {
  const result = await build({
    absWorkingDir: packageRoot,
    bundle: true,
    format: 'esm',
    logLevel: 'silent',
    platform: 'node',
    stdin: {
      contents: `
        export { localizeShowcaseSource } from './apps/docs/theme/localized-source.ts'
      `,
      loader: 'ts',
      resolveDir: packageRoot,
      sourcefile: 'verify-localized-source-entry.ts',
    },
    write: false,
  });
  const [output] = result.outputFiles;

  assert.ok(output, 'The localized source verifier must produce JavaScript.');

  return import(
    `data:text/javascript;base64,${Buffer.from(output.contents).toString('base64')}`
  );
};

const loadApiTypeDefinitions = async () => {
  const result = await build({
    absWorkingDir: packageRoot,
    bundle: true,
    format: 'esm',
    logLevel: 'silent',
    platform: 'node',
    stdin: {
      contents: `
        export { apiTypeDefinitions } from './apps/docs/src/rspress/api-type-definitions.ts'
      `,
      loader: 'ts',
      resolveDir: packageRoot,
      sourcefile: 'verify-api-type-definitions-entry.ts',
    },
    write: false,
  });
  const [output] = result.outputFiles;

  assert.ok(output, 'The API type verifier must produce JavaScript.');

  return import(
    `data:text/javascript;base64,${Buffer.from(output.contents).toString('base64')}`
  );
};

const catalog = await loadCatalog();
const sourceLocalizer = await loadSourceLocalizer();
const { apiTypeDefinitions } = await loadApiTypeDefinitions();
const slugs = catalog.componentCatalog.map(catalog.componentSlug);
const motionSlugs = catalog.motionCatalog.map(catalog.motionSlug);
const casesBySlug = new Map();
const motionFilesBySlug = new Map();

assert.ok(
  Object.keys(apiTypeDefinitions).length > 0,
  'The shared API type registry must not be empty.'
);
for (const [name, declaration] of Object.entries(apiTypeDefinitions)) {
  assert.ok(name.trim(), 'Every shared API type needs a name.');
  assert.ok(
    declaration.includes(name.replace(/\..*$/, '')) || declaration.length > 0,
    `${name} must have a non-empty declaration.`
  );
}

for (const locale of ['zh', 'en']) {
  for (const relativePath of [
    'index.mdx',
    'docs/getting-started.mdx',
    'components/index.mdx',
    'motion/index.mdx',
  ]) {
    const source = await readFile(
      resolve(docsRoot, locale, relativePath),
      'utf8'
    );
    assert.doesNotMatch(
      source,
      /LegacyDocsPage/,
      `${relativePath} must be authored directly in MDX.`
    );
    assert.match(
      source,
      new RegExp(`lang: ${locale === 'zh' ? 'zh-Hans' : 'en'}`),
      `${relativePath} must declare the exact document language.`
    );
  }

  const handbookMeta = JSON.parse(
    await readFile(resolve(docsRoot, locale, 'docs/_meta.json'), 'utf8')
  );
  assert.deepEqual(
    handbookMeta.map((item) => item.name),
    catalog.handbookPageSlugs,
    `${locale} handbook sidebar must exactly follow handbook navigation.`
  );

  for (const slug of catalog.handbookPageSlugs) {
    const pagePath = resolve(docsRoot, locale, 'docs', `${slug}.mdx`);
    const source = await readFile(pagePath, 'utf8');

    assert.match(source, /^---\n[\s\S]*?title:/, `${pagePath} needs a title.`);
    assert.match(
      source,
      /description:/,
      `${pagePath} needs a searchable description.`
    );
    assert.match(
      source,
      new RegExp(`lang: ${locale === 'zh' ? 'zh-Hans' : 'en'}`),
      `${pagePath} must declare the exact document language.`
    );
  }

  const meta = JSON.parse(
    await readFile(resolve(docsRoot, locale, 'components/_meta.json'), 'utf8')
  );
  const metaNames = meta
    .filter((item) => item.name !== 'index')
    .map((item) => item.name);

  assert.deepEqual(
    metaNames,
    slugs,
    `${locale} component sidebar must exactly follow componentCatalog.`
  );

  for (const slug of slugs) {
    const pagePath = resolve(docsRoot, locale, 'components', `${slug}.mdx`);
    const source = await readFile(pagePath, 'utf8');

    assert.match(source, /^---\n[\s\S]*?title:/, `${pagePath} needs a title.`);
    assert.match(
      source,
      /description:/,
      `${pagePath} needs a searchable description.`
    );
    assert.doesNotMatch(
      source,
      /LegacyDocsPage/,
      `${pagePath} must not use the removed compatibility bridge.`
    );
    assert.match(
      source,
      new RegExp(`lang: ${locale === 'zh' ? 'zh-Hans' : 'en'}`),
      `${pagePath} must declare the exact document language.`
    );
    const showcaseImport = source.match(
      new RegExp(`import ([A-Za-z0-9]+Showcase) from '@showcases/${slug}';`)
    );
    assert.ok(
      showcaseImport,
      `${pagePath} must import its component showcase index.`
    );
    const showcaseName = showcaseImport[1];
    assert.ok(showcaseName, `${pagePath} must name its component showcase.`);
    const showcaseSection = source.match(
      new RegExp(`<${showcaseName}>\\n([\\s\\S]*?)\\n</${showcaseName}>`)
    );
    assert.ok(
      showcaseSection,
      `${pagePath} must nest case sources inside its component showcase.`
    );
    if (locale === 'en') {
      assert.doesNotMatch(
        source,
        /^- need.+\.hour\.$/mu,
        `${pagePath} contains a broken generated usage sentence.`
      );
    }

    assert.doesNotMatch(
      source,
      /^## (?:类型定义|Type definitions)$/mu,
      `${pagePath} must reference shared API type tooltips instead of rendering a type-definition section.`
    );
    assert.doesNotMatch(
      source,
      /^## (?:组成部分|Component parts)$/mu,
      `${pagePath} must let examples and the API reference describe component composition without a repetitive parts section.`
    );

    const caseFiles = Array.from(
      showcaseSection[1].matchAll(
        new RegExp(
          `title="showcases/${slug}/cases/([^"]+\\.tsx)" file="<root>/showcases/${slug}/cases/\\1"\\n\\n\\x60\\x60\\x60`,
          'g'
        )
      ),
      (match) => match[1]
    );
    assert.ok(
      caseFiles.length > 0,
      `${pagePath} must reference its case files.`
    );

    const existingCases = casesBySlug.get(slug);
    if (existingCases) {
      assert.deepEqual(
        caseFiles,
        existingCases,
        `${slug} must reference the same cases in zh and en.`
      );
    } else {
      casesBySlug.set(slug, caseFiles);
    }
  }

  const motionMeta = JSON.parse(
    await readFile(resolve(docsRoot, locale, 'motion/_meta.json'), 'utf8')
  );
  const motionMetaNames = motionMeta
    .filter((item) => item.name !== 'index')
    .map((item) => item.name);

  assert.deepEqual(
    motionMetaNames,
    motionSlugs,
    `${locale} motion sidebar must exactly follow motionCatalog.`
  );

  for (const slug of motionSlugs) {
    const pagePath = resolve(docsRoot, locale, 'motion', `${slug}.mdx`);
    const source = await readFile(pagePath, 'utf8');

    assert.match(source, /^---\n[\s\S]*?title:/, `${pagePath} needs a title.`);
    assert.match(
      source,
      /description:/,
      `${pagePath} needs a searchable description.`
    );
    assert.match(
      source,
      new RegExp(`lang: ${locale === 'zh' ? 'zh-Hans' : 'en'}`),
      `${pagePath} must declare the exact document language.`
    );
    assert.match(
      source,
      /<MotionRecipe[\s\S]*?>[\s\S]*?<\/MotionRecipe>/u,
      `${pagePath} must render its recipe through MotionRecipe.`
    );

    const recipeFiles = Array.from(
      source.matchAll(
        new RegExp(
          `title="recipes/${slug}/([^"]+)" file="<root>/recipes/${slug}/\\1"\\n\\n\\x60\\x60\\x60`,
          'g'
        )
      ),
      (match) => match[1]
    );
    assert.ok(
      recipeFiles.length > 0,
      `${pagePath} must reference its recipe source files.`
    );

    for (const file of recipeFiles) {
      await access(resolve(docsAppRoot, 'recipes', slug, file));
    }

    const existing = motionFilesBySlug.get(slug);
    if (existing) {
      assert.deepEqual(
        recipeFiles,
        existing,
        `motion ${slug} must reference the same recipe files in zh and en.`
      );
    } else {
      motionFilesBySlug.set(slug, recipeFiles);
    }
  }
}

let caseCount = 0;
for (const slug of slugs) {
  const showcaseDirectory = resolve(docsAppRoot, 'showcases', slug);
  const indexSource = await readFile(
    resolve(showcaseDirectory, 'index.tsx'),
    'utf8'
  );
  assert.match(
    indexSource,
    /export default function [A-Za-z0-9]+Showcase/,
    `${slug}/index.tsx must expose the complete component showcase.`
  );
  assert.match(
    indexSource,
    /ComponentShowcase/,
    `${slug}/index.tsx must compose cases through ComponentShowcase.`
  );
  assert.match(
    indexSource,
    /<ComponentShowcase\s+cases=\{cases\}(?:\s+columns=\{[23]\})?\s*>\s*\{children\}\s*<\/ComponentShowcase>/u,
    `${slug}/index.tsx must pass its MDX case sources into ComponentShowcase.`
  );

  const expectedCases = casesBySlug.get(slug);
  assert.ok(expectedCases, `${slug} must have documented cases.`);
  const actualCases = (await readdir(resolve(showcaseDirectory, 'cases')))
    .filter((file) => file.endsWith('.tsx'))
    .sort();

  assert.deepEqual(
    actualCases,
    [...expectedCases].sort(),
    `${slug} must have exactly one file for every documented case.`
  );

  for (const file of expectedCases) {
    const source = await readFile(
      resolve(showcaseDirectory, 'cases', file),
      'utf8'
    );
    assert.match(
      source,
      /export default function/,
      `${slug}/${file} must own one case.`
    );
    assert.match(
      source,
      /import(?: type)? \{[^}]+\} from ['"]@heliannuuthus\/ui['"]/u,
      `${slug}/${file} must import components from the public package root.`
    );
    assert.doesNotMatch(
      source,
      /MigratedExampleCase|migrated-example-case|component-docs|showcase\.css/u,
      `${slug}/${file} must not delegate rendering to the legacy docs runtime.`
    );
    assert.doesNotMatch(
      source,
      /from ['"](?:\.\.\/)+src\//u,
      `${slug}/${file} must not import private docs component helpers.`
    );
    assert.ok(
      indexSource.includes(`./cases/${file.replace(/\.tsx$/, '')}`),
      `${slug}/index.tsx must import ${file}.`
    );
  }

  caseCount += expectedCases.length;
}

assert.ok(
  caseCount >= 196,
  `The migration must preserve at least 196 documented cases; found ${caseCount}.`
);

const assertMissing = async (path) => {
  try {
    await access(path);
    assert.fail(`${path} must be removed after the Rspress migration.`);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
};

await assertMissing(resolve(docsAppRoot, 'src/rspress/legacy-docs-page.tsx'));
await assertMissing(resolve(docsAppRoot, 'src/showcase.tsx'));
await assertMissing(
  resolve(docsAppRoot, 'showcases/_shared/migrated-example-case.tsx')
);
await assertMissing(resolve(docsAppRoot, 'src/showcase.css'));
await assertMissing(resolve(docsAppRoot, 'src/component-docs.tsx'));

const legacyPreviewSources = (
  await readdir(resolve(docsAppRoot, 'src'))
).filter(
  (file) =>
    /(?:^|-)previews?\.tsx$/u.test(file) || /^component-harness/u.test(file)
);
assert.deepEqual(
  legacyPreviewSources,
  [],
  'The Rspress docs must not retain a centralized preview implementation.'
);

const themeIndex = await readFile(
  resolve(docsAppRoot, 'theme/index.tsx'),
  'utf8'
);
const themeLayout = await readFile(
  resolve(docsAppRoot, 'theme/layout.tsx'),
  'utf8'
);
const themeCodeBlock = await readFile(
  resolve(docsAppRoot, 'theme/code-block.tsx'),
  'utf8'
);
const themeCss = await readFile(
  resolve(docsAppRoot, 'theme/theme.css'),
  'utf8'
);
const themeMdxContent = await readFile(
  resolve(docsAppRoot, 'theme/mdx-content.tsx'),
  'utf8'
);
const themeMdxDirectives = await readFile(
  resolve(docsAppRoot, 'theme/mdx-directives.tsx'),
  'utf8'
);
const remarkUiDirectives = await readFile(
  resolve(docsAppRoot, 'src/rspress/remark-ui-directives.ts'),
  'utf8'
);
const rspressConfig = await readFile(
  resolve(docsAppRoot, 'rspress.config.ts'),
  'utf8'
);
const themeInternalLink = await readFile(
  resolve(docsAppRoot, 'theme/internal-link.tsx'),
  'utf8'
);
const themeSearch = await readFile(
  resolve(docsAppRoot, 'theme/search.tsx'),
  'utf8'
);
const componentsOverview = await readFile(
  resolve(docsAppRoot, 'src/pages/components.tsx'),
  'utf8'
);
const componentShowcase = await readFile(
  resolve(docsAppRoot, 'showcases/_shared/component-showcase.tsx'),
  'utf8'
);
const componentShowcaseCss = await readFile(
  resolve(docsAppRoot, 'showcases/case.css'),
  'utf8'
);
const apiTable = await readFile(
  resolve(docsAppRoot, 'src/rspress/api-table.tsx'),
  'utf8'
);
const localeRedirect = await readFile(
  resolve(docsAppRoot, 'src/rspress/locale-redirect.tsx'),
  'utf8'
);
const localizedSourceFixture = await readFile(
  resolve(docsAppRoot, 'showcases/button/cases/combination-button.tsx'),
  'utf8'
);
const localizedChineseSource = sourceLocalizer.localizeShowcaseSource(
  localizedSourceFixture,
  'zh'
);
const localizedEnglishSource = sourceLocalizer.localizeShowcaseSource(
  localizedSourceFixture,
  'en'
);
const cardSemanticDom = await readFile(
  resolve(docsAppRoot, 'showcases/card/semantic-dom.tsx'),
  'utf8'
);
const resizableShowcase = await readFile(
  resolve(docsAppRoot, 'showcases/resizable/index.tsx'),
  'utf8'
);
const resizableBasicCase = await readFile(
  resolve(docsAppRoot, 'showcases/resizable/cases/basic-usage.tsx'),
  'utf8'
);
const resizableVerticalCase = await readFile(
  resolve(docsAppRoot, 'showcases/resizable/cases/vertical-area.tsx'),
  'utf8'
);
const scrollAreaShowcase = await readFile(
  resolve(docsAppRoot, 'showcases/scroll-area/index.tsx'),
  'utf8'
);
const scrollAreaAnimatedCase = await readFile(
  resolve(
    docsAppRoot,
    'showcases/scroll-area/cases/animated-release-stream.tsx'
  ),
  'utf8'
);
const scrollAreaAnimatedCss = await readFile(
  resolve(
    docsAppRoot,
    'showcases/scroll-area/cases/animated-release-stream.css'
  ),
  'utf8'
);

for (const source of [localizedChineseSource, localizedEnglishSource]) {
  assert.doesNotMatch(
    source,
    /ZhExample|EnExample|locale\s*[?:=]/u,
    'Visible case source must not expose bilingual runtime wrappers.'
  );
  assert.match(
    source,
    /export default Example;/u,
    'Visible case source must export one directly copyable example.'
  );
}
assert.match(localizedChineseSource, /分页操作/u);
assert.doesNotMatch(localizedChineseSource, /Pagination actions/u);
assert.match(localizedEnglishSource, /Pagination actions/u);
assert.doesNotMatch(localizedEnglishSource, /分页操作/u);

assert.match(
  cardSemanticDom,
  /import \{ Button, Card, Typography \} from ['"]@heliannuuthus\/ui['"]/u,
  'The Card semantic DOM explorer must use public UI components.'
);
for (const locale of ['zh', 'en']) {
  const cardPage = await readFile(
    resolve(docsRoot, locale, 'components/card.mdx'),
    'utf8'
  );
  assert.match(
    cardPage,
    new RegExp(`<CardSemanticDom locale="${locale}" \\/>`),
    `${locale}/components/card.mdx must render the interactive semantic DOM explorer.`
  );
}

assert.equal(
  [...resizableShowcase.matchAll(/span: ['"]full['"]/gu)].length,
  3,
  'Resizable interaction cases must retain the full-width workspace contract.'
);
for (const [source, pattern, message] of [
  [
    resizableBasicCase,
    /resizable-workspace-shell/u,
    'The basic Resizable case must render a recognizable workspace.',
  ],
  [
    resizableVerticalCase,
    /resizable-terminal-panel/u,
    'The vertical Resizable case must render an editor and terminal scenario.',
  ],
]) {
  assert.match(source, pattern, message);
}
assert.doesNotMatch(
  resizableBasicCase,
  /panel: ['"](?:文件列表|内容预览|file list|content preview)['"]/u,
  'Resizable cases must not regress to abstract text-only placeholder panels.'
);
assert.match(
  scrollAreaShowcase,
  /animated-release-stream/u,
  'Scroll Area documentation must retain the navigable animated release stream.'
);
assert.match(
  scrollAreaAnimatedCase,
  /useInView[\s\S]*useReducedMotion/u,
  'The animated Scroll Area case must preserve viewport-driven motion and reduced-motion behavior.'
);
assert.match(
  scrollAreaAnimatedCss,
  /@media \(prefers-reduced-motion: reduce\)/u,
  'The animated Scroll Area case must ship a reduced-motion CSS fallback.'
);

assert.doesNotMatch(
  themeIndex,
  /export \* from ['"]@rspress\/core\/theme-original['"]/,
  'The docs theme must not restore the Rspress default visual theme.'
);
assert.match(
  themeIndex,
  /export \{ DocsCallout as Callout \} from ['"]\.\/mdx-directives['"]/u,
  'Rspress callouts must render through the UI-backed docs directive layer.'
);
assert.match(
  rspressConfig,
  /remarkPlugins: \[remarkDirective, remarkUiDirectives\]/u,
  'Rspress must register the shared directive parser before the UI transformer.'
);
assert.match(
  themeMdxDirectives,
  /import \{[\s\S]*Alert[\s\S]*Collapsible[\s\S]*Tabs[\s\S]*Tooltip[\s\S]*Typography[\s\S]*\} from ['"]@heliannuuthus\/ui['"]/u,
  'MDX directives must render entirely through public UI components.'
);
for (const component of [
  'DocsAdmonition',
  'DocsCollapse',
  'DocsHint',
  'DocsTab',
  'DocsTabs',
]) {
  assert.ok(
    themeMdxContent.includes(component),
    `The MDX provider must expose ${component}.`
  );
  assert.ok(
    remarkUiDirectives.includes(`'${component}'`),
    `The remark transformer must emit ${component}.`
  );
}
assert.doesNotMatch(
  `${themeMdxDirectives}\n${remarkUiDirectives}`,
  /dangerouslySetInnerHTML|data-island|@heroui/u,
  'The docs directive layer must not copy the blog HTML or island runtime.'
);
for (const locale of ['zh', 'en']) {
  const layoutPage = await readFile(
    resolve(docsRoot, locale, 'components/layout.mdx'),
    'utf8'
  );
  for (const syntax of [':::note', '::::tabs', ':hint[', ':::collapse']) {
    assert.ok(
      layoutPage.includes(syntax),
      `${locale}/components/layout.mdx must exercise ${syntax}.`
    );
  }
}
assert.doesNotMatch(
  themeLayout,
  /OriginalLayout|@rspress\/core\/theme-original/,
  'The docs shell must be composed from the public UI package.'
);
assert.match(
  themeLayout,
  /from ['"]@heliannuuthus\/ui['"]/,
  'The docs shell must consume the public UI package root.'
);
assert.match(
  themeLayout,
  /InternalButtonLink/u,
  'The docs shell must route internal controls without full-page reloads.'
);
assert.match(
  themeInternalLink,
  /import \{ Link \} from ['"]@rspress\/core\/theme-original['"]/u,
  'Internal button links must use the Rspress client router.'
);
assert.match(
  themeInternalLink,
  /buttonVariants/u,
  'Internal links must preserve the public Button visual contract.'
);
assert.match(
  themeCodeBlock,
  /import \{[^}]*Button[^}]*Tooltip[^}]*Typography[^}]*\} from ['"]@heliannuuthus\/ui['"]/s,
  'The code block must use the public Button, Tooltip, and Typography components.'
);
assert.doesNotMatch(
  themeCodeBlock,
  /\btitle=/u,
  'Code toolbar actions must not fall back to native title tooltips.'
);
assert.match(
  themeCodeBlock,
  /<CodeXml aria-hidden="true" \/>/u,
  'Code disclosure must use the same centered Lucide icon system as the other toolbar actions.'
);
assert.match(
  themeCodeBlock,
  /localizeShowcaseSource/u,
  'Case source blocks must render only the active locale example.'
);
assert.match(
  themeCodeBlock,
  /<WrapText aria-hidden="true" \/>/u,
  'Code blocks must expose line wrapping from the code viewport toolbar.'
);
assert.match(
  themeCss,
  /\.docs-code-content\[data-wrap='true'\] code \{[^}]*white-space: pre-wrap;/su,
  'Code blocks must wrap long lines only when wrapping is enabled.'
);
assert.match(
  themeCss,
  /\.docs-code-viewport-toolbar \{[^}]*position: absolute;/su,
  'Copy and wrapping controls must be positioned inside the code viewport.'
);
assert.match(
  themeCodeBlock,
  /https:\/\/stackblitz\.com\/fork\/github\/heliannuuthus\/ui/u,
  'Case source blocks must link to the public StackBlitz project.'
);
assert.match(
  themeCodeBlock,
  /https:\/\/codesandbox\.io\/p\/github\/heliannuuthus\/ui\/main/u,
  'Case source blocks must link to the public CodeSandbox project.'
);
assert.doesNotMatch(
  themeCodeBlock,
  /PencilLine|editOnGitHub|github\.com\/heliannuuthus\/ui\/edit/u,
  'Case source blocks must not render a GitHub edit action.'
);
const copyActionIndex = themeCodeBlock.indexOf('<Copy aria-hidden="true" />');
const codeSandboxActionIndex = themeCodeBlock.indexOf(
  '<Tooltip content={labels.openCodeSandbox}>'
);
const stackBlitzActionIndex = themeCodeBlock.indexOf(
  '<Tooltip content={labels.openStackBlitz}>'
);
const disclosureActionIndex = themeCodeBlock.indexOf(
  '<CodeXml aria-hidden="true" />'
);
assert.ok(
  copyActionIndex < codeSandboxActionIndex &&
    codeSandboxActionIndex < stackBlitzActionIndex &&
    stackBlitzActionIndex < disclosureActionIndex,
  'Case source toolbar must place copy and playground actions before the code disclosure action.'
);
assert.doesNotMatch(
  themeCodeBlock,
  /@rspress\/core\/theme-original/,
  'The code block must not import the Rspress default visual theme.'
);
for (const component of [
  'Button',
  'Separator',
  'Table.Primitive',
  'Table.Header',
  'Table.Body',
  'Table.Row',
  'Table.Head',
  'Table.Cell',
  'Typography.Title',
  'Typography.Text',
  'Typography.Blockquote',
  'Typography.Code',
]) {
  assert.ok(
    themeMdxContent.includes(component),
    `The MDX renderer must map visible content through public ${component}.`
  );
}
assert.match(
  themeMdxContent,
  /InternalButtonLink/u,
  'MDX links must use the Rspress client router.'
);
assert.match(
  themeMdxContent,
  /includes\(['"]rp-header-anchor['"]\)\) return null/u,
  'Heading ids may remain addressable, but visible title anchor controls must not render.'
);
assert.doesNotMatch(
  themeCss,
  /\.rp-header-anchor/u,
  'The docs theme must not retain a second visible heading-anchor interaction.'
);
assert.match(
  componentsOverview,
  /import \{ Link \} from ['"]@rspress\/core\/theme-original['"]/u,
  'Component catalog cards must use the Rspress client router.'
);
assert.match(
  componentShowcase,
  /import \{ Card, Masonry, Typography \} from ['"]@heliannuuthus\/ui['"]/,
  'Case cards and their responsive flow must use public UI components.'
);
assert.match(
  componentShowcase,
  /CodeBlockDisclosureContext\.Provider/u,
  'Case source state must be shared with the code block toolbar.'
);
assert.match(
  componentShowcase,
  /<Masonry[\s\S]*className="component-showcase-flow"[\s\S]*minColumnWidth="26rem"/u,
  'Component cases must use the shared container-responsive Masonry flow.'
);
assert.match(
  componentShowcase,
  /<Card[\s\S]*className="component-case"[\s\S]*variant="outline"/u,
  'Every case shell must preserve the public Card radius and slot contract.'
);
assert.match(
  componentShowcaseCss,
  /\.component-case-preview \{[^}]*justify-content: center;/su,
  'Every case preview must provide a horizontally centered rendering area.'
);
assert.match(
  themeCodeBlock,
  /aria-expanded=\{sourceDisclosure\.expanded\}/u,
  'Case source must use an explicit toolbar disclosure button.'
);
assert.doesNotMatch(
  componentShowcase,
  /<Toggle(?:\.|\s)/u,
  'One-shot case source actions must not be modeled as toggles.'
);
assert.doesNotMatch(
  componentShowcase,
  /<Collapsible/u,
  'Case source must not fall back to the legacy text-triggered Collapsible.'
);
assert.doesNotMatch(
  componentShowcase,
  /<(?:h[1-6]|p)>/u,
  'Case card text must not bypass the public Typography component.'
);
assert.match(
  apiTable,
  /import \{ Popover, Table, Tag, Typography \} from ['"]@heliannuuthus\/ui['"]/,
  'API tables must use the public Popover, Table, Tag, and Typography components.'
);
assert.match(
  apiTable,
  /const declarationMembers =/u,
  'API type cards must derive and expose the fields in structured declarations.'
);
assert.match(
  themeCss,
  /\.docs-api-type-popover \{[^}]*width: min\(23rem,/su,
  'API type cards must remain compact instead of spanning the API table.'
);
assert.doesNotMatch(
  apiTable,
  /\bTooltip\b/u,
  'Structured API type definitions must not use a transient Tooltip.'
);
assert.doesNotMatch(
  apiTable,
  /<(?:table|thead|tbody|tfoot|tr|th|td|code)\b/u,
  'API tables must not retain parallel native table rendering.'
);
assert.match(
  themeLayout,
  /<UiLayout\.Sidebar/u,
  'The docs sidebars must use the public Layout.Sidebar.'
);
assert.doesNotMatch(
  themeLayout,
  /<(?:aside|h[1-6]|p|a)\b/u,
  'The docs shell must not bypass public components for visible controls and text.'
);
assert.match(
  themeSearch,
  /Typography\.(?:Text|Title)/u,
  'Search copy must use the public Typography component.'
);
assert.match(
  localeRedirect,
  /import \{ Button, Layout, Stack, Typography \} from ['"]@heliannuuthus\/ui['"]/,
  'The locale fallback must be composed from public UI components.'
);
assert.doesNotMatch(
  localeRedirect,
  /<(?:main|h[1-6]|p|a)\b/u,
  'The locale fallback must not retain parallel native UI rendering.'
);

const packageJson = JSON.parse(
  await readFile(resolve(docsAppRoot, 'package.json'), 'utf8')
);
assert.match(packageJson.scripts.dev, /^rspress dev\b/);
assert.match(packageJson.scripts.build, /rspress build$/);
assert.equal(packageJson.devDependencies.vite, undefined);

globalThis.console.log(
  `Verified ${catalog.handbookPageSlugs.length} bilingual handbook routes, ` +
    `${slugs.length} component routes, and ${caseCount} single-file cases ` +
    'with no legacy route shell.'
);
