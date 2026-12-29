import {
  Button,
  DropdownMenu,
  Layout as UiLayout,
  Provider,
  ScrollArea,
  Segmented,
  Tag,
  Typography,
} from '@heliannuuthus/ui';
import {
  Content,
  useFrontmatter,
  useLocation,
  useNavigate,
  usePageData,
} from '@rspress/core/runtime';
import {
  ExternalLink,
  Languages,
  Menu,
  Monitor,
  Moon,
  PanelLeftClose,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  componentGroups,
  componentNavigationName,
  componentSlug,
} from '../src/component-catalog';
import {
  motionGroups,
  motionNavigationName,
  motionSlug,
} from '../src/motion-catalog';
import { handbookSections } from '../src/handbook-navigation';
import { DocsMdxProvider } from './mdx-content';
import { InternalButtonLink } from './internal-link';
import { Search } from './search';
import { isThemePreference, useThemeState } from './theme-state';
import { TableOfContents } from './table-of-contents';
import { useActiveToc } from './use-active-toc';

type Locale = 'en' | 'zh';

const groupNames = {
  actions: { en: 'Actions and menus', zh: '操作与菜单' },
  content: { en: 'Content', zh: '内容展示' },
  dataDisplay: { en: 'Data display', zh: '数据展示' },
  feedback: { en: 'Feedback', zh: '反馈' },
  forms: { en: 'Forms', zh: '表单' },
  general: { en: 'General', zh: '通用' },
  layout: { en: 'Layout', zh: '布局' },
  navigation: { en: 'Navigation', zh: '导航' },
  overlays: { en: 'Overlays', zh: '浮层' },
} as const;

const routeLocale = (pathname: string): Locale =>
  pathname.split('/').filter(Boolean)[0] === 'en' ? 'en' : 'zh';

const normalizePath = (pathname: string) => pathname.replace(/\/$/, '');

export const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { frontmatter } = useFrontmatter();
  const { page } = usePageData();
  const activeTocId = useActiveToc(page.toc);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [appearanceMenuOpen, setAppearanceMenuOpen] = useState(false);
  const [theme, setTheme, resolvedTheme] = useThemeState();
  const headerRef = useRef<HTMLElement>(null);

  // This layout replaces DocContent, which owns hash scrolling in the default
  // theme. scrollIntoView honors each target's scroll-margin-top.
  useLayoutEffect(() => {
    let id = location.hash.slice(1);
    if (!id) return;
    try {
      id = decodeURIComponent(id);
    } catch {
      // Keep malformed escapes literal so a copied URL cannot break the page.
    }
    document.getElementById(id)?.scrollIntoView();
  }, [location.hash, location.pathname]);
  const locale = routeLocale(location.pathname);
  const componentPage = location.pathname.startsWith(`/${locale}/components`);
  const motionPage = location.pathname.startsWith(`/${locale}/motion`);
  const handbookPage = location.pathname.startsWith(`/${locale}/docs`);
  const sidebarPage = componentPage || motionPage || handbookPage;
  const activeSection = motionPage
    ? 'motion'
    : componentPage
      ? 'components'
      : 'guide';
  const pageType =
    typeof frontmatter.pageType === 'string' ? frontmatter.pageType : 'article';

  useEffect(() => {
    document.documentElement.setAttribute(
      'lang',
      locale === 'zh' ? 'zh-Hans' : 'en'
    );
    if (location.pathname.split('/')[1] !== locale) return;
    try {
      window.localStorage.setItem('heliannuuthus-ui-locale', locale);
    } catch {
      // 存储不可用时仍允许切换语言。
    }
  }, [locale, location.pathname]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    let previousY = window.scrollY;
    let directionAnchor = previousY;
    let direction = 0;
    let frame = window.requestAnimationFrame(() => {
      frame = 0;
      setHeaderHidden(false);
    });

    const updateHeader = () => {
      frame = 0;
      const maximumY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const currentY = Math.max(0, Math.min(window.scrollY, maximumY));
      const delta = currentY - previousY;
      previousY = currentY;

      if (
        currentY <= header.offsetHeight ||
        header.querySelector(':focus-visible')
      ) {
        directionAnchor = currentY;
        direction = 0;
        setHeaderHidden(false);
        return;
      }
      if (delta === 0) return;

      const nextDirection = delta > 0 ? 1 : -1;
      if (nextDirection !== direction) {
        direction = nextDirection;
        directionAnchor = currentY - delta;
      }
      // 累计位移，避免触控板轻微抖动导致导航反复闪现。
      if (Math.abs(currentY - directionAnchor) < 8) return;
      directionAnchor = currentY;
      setHeaderHidden(nextDirection > 0);
    };

    const handleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeader);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [location.pathname]);

  if (frontmatter.pageType === 'blank') {
    return (
      <Provider appearance={theme}>
        <Content />
      </Provider>
    );
  }

  const switchLocale = () => {
    const nextLocale = locale === 'zh' ? 'en' : 'zh';
    const segments = location.pathname.split('/').filter(Boolean);

    if (segments[0] === 'zh' || segments[0] === 'en') {
      segments[0] = nextLocale;
    } else {
      segments.unshift(nextLocale);
    }

    void navigate(
      `/${segments.join('/')}${location.pathname.endsWith('/') ? '/' : ''}${location.search}${location.hash}`
    );
  };

  return (
    <Provider appearance={theme}>
      <UiLayout
        className="docs-site-shell"
        data-header-hidden={
          (headerHidden && !navigationOpen && !appearanceMenuOpen) || undefined
        }
      >
        <Button
          className="docs-skip-link"
          href="#main-content"
          size="sm"
          variant="ghost"
        >
          {locale === 'zh' ? '跳到正文' : 'Skip to content'}
        </Button>
        <UiLayout.Header
          className="docs-header"
          onFocusCapture={() => setHeaderHidden(false)}
          ref={headerRef}
        >
          <div className="docs-header-start">
            {sidebarPage ? (
              <Button
                aria-label={
                  navigationOpen
                    ? locale === 'zh'
                      ? '关闭导航'
                      : 'Close navigation'
                    : locale === 'zh'
                      ? '打开导航'
                      : 'Open navigation'
                }
                className="docs-mobile-menu"
                onClick={() => setNavigationOpen((open) => !open)}
                size="icon"
                variant="ghost"
              >
                {navigationOpen ? (
                  <X aria-hidden="true" />
                ) : (
                  <Menu aria-hidden="true" />
                )}
              </Button>
            ) : null}

            <div className="docs-brand-slot">
              <InternalButtonLink
                aria-current={
                  normalizePath(location.pathname) === `/${locale}`
                    ? 'page'
                    : undefined
                }
                className="docs-brand"
                href={`/${locale}/`}
                size="sm"
                variant="ghost"
              >
                <img alt="" height="30" src="/heliannuuthus.png" width="30" />
                <Typography.Text as="span" weight="semibold">
                  Heliannuuthus UI
                </Typography.Text>
              </InternalButtonLink>
            </div>
          </div>

          <div className="docs-header-switcher">
            <Segmented
              aria-label={locale === 'zh' ? '切换文档板块' : 'Switch section'}
              size="sm"
              value={activeSection}
              onChange={(next) => {
                if (next === 'motion') {
                  void navigate(`/${locale}/motion/`);
                } else if (next === 'components') {
                  void navigate(`/${locale}/components/`);
                } else {
                  void navigate(`/${locale}/docs/getting-started`);
                }
              }}
              options={[
                {
                  label: locale === 'zh' ? '指南' : 'Guide',
                  value: 'guide',
                },
                {
                  label: locale === 'zh' ? '组件' : 'UI',
                  value: 'components',
                },
                {
                  label: locale === 'zh' ? '动效' : 'Motion',
                  value: 'motion',
                },
              ]}
            />
          </div>

          <div className="docs-header-actions">
            <Search />
            <DropdownMenu
              align="end"
              classes={{ content: 'docs-theme-menu' }}
              onOpenChange={setAppearanceMenuOpen}
              items={[
                {
                  type: 'label',
                  label: locale === 'zh' ? '外观' : 'Appearance',
                },
                {
                  type: 'radio',
                  value: theme,
                  onChange: (value) => {
                    if (isThemePreference(value)) setTheme(value);
                  },
                  items: [
                    {
                      label: (
                        <span className="docs-theme-option">
                          <Sun aria-hidden="true" />
                          {locale === 'zh' ? '浅色' : 'Light'}
                        </span>
                      ),
                      value: 'light',
                    },
                    {
                      label: (
                        <span className="docs-theme-option">
                          <Moon aria-hidden="true" />
                          {locale === 'zh' ? '深色' : 'Dark'}
                        </span>
                      ),
                      value: 'dark',
                    },
                    {
                      label: (
                        <span className="docs-theme-option">
                          <Monitor aria-hidden="true" />
                          {locale === 'zh' ? '跟随系统' : 'System'}
                        </span>
                      ),
                      value: 'system',
                    },
                  ],
                },
              ]}
              side="bottom"
              size="sm"
              trigger={
                <Button
                  aria-label={
                    locale === 'zh'
                      ? `切换外观，当前为${theme === 'system' ? '跟随系统' : resolvedTheme === 'dark' ? '深色' : '浅色'}`
                      : `Change appearance, currently ${theme === 'system' ? 'system' : resolvedTheme}`
                  }
                  className="docs-theme-switch"
                  size="icon-sm"
                  title={locale === 'zh' ? '切换外观' : 'Change appearance'}
                  variant="ghost"
                >
                  {theme === 'system' ? (
                    <Monitor aria-hidden="true" />
                  ) : resolvedTheme === 'dark' ? (
                    <Moon aria-hidden="true" />
                  ) : (
                    <Sun aria-hidden="true" />
                  )}
                </Button>
              }
            />
            <Button
              aria-label={locale === 'zh' ? 'Switch to English' : '切换到中文'}
              className="docs-locale-switch"
              onClick={switchLocale}
              size="sm"
              variant="ghost"
            >
              <Languages aria-hidden="true" />
              <Typography.Text as="span" size="sm" weight="medium">
                {locale === 'zh' ? 'EN' : '中文'}
              </Typography.Text>
            </Button>
            <Button
              aria-label="GitHub"
              href="https://github.com/heliannuuthus/ui"
              size="icon-sm"
              target="_blank"
              variant="ghost"
            >
              <ExternalLink aria-hidden="true" />
            </Button>
          </div>
        </UiLayout.Header>

        <UiLayout className="docs-body-layout">
          {sidebarPage ? (
            <UiLayout.Sidebar
              className="docs-sidebar"
              collapsible={false}
              data-open={navigationOpen || undefined}
              width={{ expanded: 'var(--docs-sidebar-width)' }}
            >
              <ScrollArea
                className="docs-sidebar-scroll"
                orientation="vertical"
                scrollbar={{ size: 'sm', visibility: 'auto' }}
              >
                <nav
                  aria-label={
                    componentPage
                      ? locale === 'zh'
                        ? '组件导航'
                        : 'Component navigation'
                      : motionPage
                        ? locale === 'zh'
                          ? '动效配方导航'
                          : 'Motion recipes navigation'
                        : locale === 'zh'
                          ? '文档章节导航'
                          : 'Guide navigation'
                  }
                >
                  {componentPage ? (
                    <>
                      <InternalButtonLink
                        aria-current={
                          normalizePath(location.pathname) ===
                          `/${locale}/components`
                            ? 'page'
                            : undefined
                        }
                        block
                        className="docs-sidebar-overview"
                        href={`/${locale}/components/`}
                        onClick={() => setNavigationOpen(false)}
                        size="sm"
                        variant="ghost"
                      >
                        {locale === 'zh' ? '组件总览' : 'Overview'}
                      </InternalButtonLink>
                      {componentGroups.map((group) => (
                        <section className="docs-sidebar-group" key={group.key}>
                          <Typography.Title level={2}>
                            {groupNames[group.key][locale]}
                          </Typography.Title>
                          <ul>
                            {group.items.map((name) => {
                              const href = `/${locale}/components/${componentSlug(name)}`;
                              return (
                                <li key={name}>
                                  <InternalButtonLink
                                    aria-current={
                                      normalizePath(location.pathname) === href
                                        ? 'page'
                                        : undefined
                                    }
                                    block
                                    href={href}
                                    onClick={() => setNavigationOpen(false)}
                                    size="sm"
                                    variant="ghost"
                                  >
                                    {componentNavigationName(name, locale)}
                                  </InternalButtonLink>
                                </li>
                              );
                            })}
                          </ul>
                        </section>
                      ))}
                    </>
                  ) : motionPage ? (
                    <>
                      <div className="docs-sidebar-package">
                        <Tag>AI-Native Open-Code</Tag>
                      </div>
                      <InternalButtonLink
                        aria-current={
                          normalizePath(location.pathname) ===
                          `/${locale}/motion`
                            ? 'page'
                            : undefined
                        }
                        block
                        className="docs-sidebar-overview"
                        href={`/${locale}/motion/`}
                        onClick={() => setNavigationOpen(false)}
                        size="sm"
                        variant="ghost"
                      >
                        {locale === 'zh' ? '动效配方' : 'Recipes'}
                      </InternalButtonLink>
                      {motionGroups.map((group) => (
                        <section className="docs-sidebar-group" key={group.key}>
                          <Typography.Title level={2}>
                            {locale === 'zh' ? group.title : group.enTitle}
                          </Typography.Title>
                          <ul>
                            {group.items.map((name) => {
                              const href = `/${locale}/motion/${motionSlug(name)}`;
                              return (
                                <li key={name}>
                                  <InternalButtonLink
                                    aria-current={
                                      normalizePath(location.pathname) === href
                                        ? 'page'
                                        : undefined
                                    }
                                    block
                                    href={href}
                                    onClick={() => setNavigationOpen(false)}
                                    size="sm"
                                    variant="ghost"
                                  >
                                    {motionNavigationName(name, locale)}
                                  </InternalButtonLink>
                                </li>
                              );
                            })}
                          </ul>
                        </section>
                      ))}
                    </>
                  ) : (
                    handbookSections.map((section) => (
                      <section className="docs-sidebar-group" key={section.key}>
                        <Typography.Title level={2}>
                          {section.labels[locale]}
                        </Typography.Title>
                        <ul>
                          {section.items.map((item) => {
                            const href =
                              item.slug === 'getting-started'
                                ? `/${locale}/docs/getting-started`
                                : `/${locale}/#${item.slug}`;
                            return (
                              <li key={item.slug}>
                                <InternalButtonLink
                                  aria-current={
                                    normalizePath(location.pathname) ===
                                    `/${locale}/docs/${item.slug}`
                                      ? 'page'
                                      : undefined
                                  }
                                  block
                                  href={href}
                                  onClick={() => setNavigationOpen(false)}
                                  size="sm"
                                  variant="ghost"
                                >
                                  {item.labels[locale]}
                                </InternalButtonLink>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    ))
                  )}
                </nav>
              </ScrollArea>
              <Button
                className="docs-sidebar-close"
                onClick={() => setNavigationOpen(false)}
                size="sm"
                variant="ghost"
              >
                <PanelLeftClose aria-hidden="true" />
                {locale === 'zh' ? '收起导航' : 'Close navigation'}
              </Button>
            </UiLayout.Sidebar>
          ) : null}

          {navigationOpen ? (
            <Button
              aria-label={locale === 'zh' ? '关闭导航' : 'Close navigation'}
              className="docs-sidebar-backdrop"
              onClick={() => setNavigationOpen(false)}
              variant="ghost"
            />
          ) : null}

          <UiLayout.Content
            className="docs-main"
            id="main-content"
            tabIndex={-1}
          >
            <DocsMdxProvider>
              <article
                className="docs-article rspress-doc"
                data-page-type={pageType}
              >
                <Content />
              </article>
            </DocsMdxProvider>
          </UiLayout.Content>

          {page.toc.length > 0 ? (
            <UiLayout.Sidebar
              className="docs-toc"
              collapsible={false}
              side="end"
              width={{ expanded: 'var(--docs-toc-width)' }}
            >
              <TableOfContents
                activeId={activeTocId}
                items={page.toc}
                locale={locale}
              />
            </UiLayout.Sidebar>
          ) : null}
        </UiLayout>
      </UiLayout>
    </Provider>
  );
};
