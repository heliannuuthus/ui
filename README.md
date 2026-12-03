# @heliannuuthus/ui

Accessible shadcn-style primitives shared by Heliannuuthus products.

Requires React 19 and React DOM 19.

Import the static stylesheet once at the application entry, then use named
imports from the package root:

```tsx
import '@heliannuuthus/ui/styles.css';
import { Button, Input, Provider, Radio } from '@heliannuuthus/ui';
import './app.css';

<Provider
  appearance="system"
  theme={{ colors: { base: { primary: 'oklch(0.55 0.17 155)' } } }}
  components={{ Button: { size: 'sm' } }}
>
  <Input.OTP maxLength={6} />
  <Radio.Group options={options} />
  <Button>Save</Button>
</Provider>;
```

This integration is independent of the package manager and build tool. Install
with pnpm, npm, Yarn, or Bun, and bundle with Vite, Rollup, Webpack, Rspack,
Parcel, Next.js, or another ESM-aware tool.

The stylesheet is generated once from the complete component source set, so
Tailwind utilities are deduplicated and no style runtime or framework plugin is
required. The JavaScript root remains style-free and tree-shakeable.

Semantic token defaults live in a named CSS layer, so unlayered application
styles can override them even when a component is loaded by an asynchronous
route. `Provider` applies appearance and semantic-token overrides to its
component tree, while the imported stylesheet supplies document-wide defaults,
reset, focus rules, and portal styles.

Component subpaths are private implementation details. The package build
verifies every public export, the root and stylesheet integration, tree shaking,
the packaged component modules, and a gzip size budget for the static CSS.

The package is intentionally domain-neutral. Authentication flows, API calls, routing and product copy stay in Pallas.

The package implements the domain-neutral shadcn/ui primitives that belong in
the shared Base UI foundation, including Heliannuuthus-owned recipe exports for
Table, Date Picker, Form, Input.Number, and Typography.

Form state is available through typed, engine-independent hooks. Create an
instance with `useForm` or `Form.useForm`, subscribe to a field or selector with
`useWatch` or `Form.useWatch`, and read the current instance below a `Form` with
`useFormInstance`. Programmatic changes use the typed methods on the form
instance, including `setValue`, `reset`, `setError`, `trigger` and `getValues`.

## Documentation

The documentation site in `apps/docs` uses Rspress 2. Chinese and English MDX
routes live in `apps/docs/docs/zh` and `apps/docs/docs/en`. Component examples
use one file per meaningful case under `apps/docs/showcases/<slug>/cases`, with
that component's `index.tsx` composing the full showcase. Rspress owns the
content and build pipeline, while the visible shell, component search, and code
block controls are composed from the public `@heliannuuthus/ui` package.

Run it locally with `pnpm --filter @heliannuuthus/ui-docs dev`. The site is
served on `http://localhost:13001`.

## Workspace policy

`@heliannuuthus/ui` is the single source of truth for domain-neutral frontend primitives across Heliannuuthus projects. If a product needs a missing base component or a reusable capability, implement and document it here first instead of creating a product-local primitive.

Public APIs target Ant Design-level maturity—consistent naming and defaults, strong TypeScript types, controlled and uncontrolled modes where appropriate, refs, events, sizes, variants, composition, and deliberate extension points—without depending on Ant Design or providing a compatibility facade.

Styling extensions follow one contract across the package: `className` and
`style` target the root node, while composite components expose matching
`classes` and `styles` maps for internal semantic slots. Slot maps never
repeat the root target.

Public names use component context: `input`, `calendar`, `render`, `empty`,
and `clearable`. Related settings use feature configs such as
`confirm: { label, onClick }`, `delay: { open, close }`,
`offset: { side, align }`, and Pagination's `limit` config. This API change
removes the previous flat names rather than retaining compatibility aliases.
Sources: `src/components/dialog.tsx:17`, `src/components/popover.tsx:15`,
`src/components/pagination.tsx:70`, and `src/components/input.tsx:19`.

Toast option objects follow Sonner's supported capabilities: `classes` covers
its class slots, while `styles` customizes action/cancel buttons only.
Source: `src/components/sonner.tsx:21`.

## Design documents

- [`docs/form-integration.md`](docs/form-integration.md) defines the unified
  Form integration contract, control compatibility matrix and engine boundary.
- [`docs/prop-types.md`](docs/prop-types.md) records the repeated-prop audit,
  reusable prop capability types (`src/types/props.ts`), and `interface` /
  `type` / `class` conventions.

## CI/CD

The repository uses the reusable workflows from
[`heliannuuthus/hephaestus`](https://github.com/heliannuuthus/hephaestus):

- Pull requests and pushes to `main` run linting, formatting checks, type
  checking, the package and documentation builds, and `pnpm pack`.
- A successful `main` pipeline deploys `apps/docs/dist` to GitHub Pages.
- A successful `v*` tag pipeline publishes the package to npm with provenance.
- Manual dispatch runs validation only; production delivery remains branch- or
  tag-driven.

Documentation deployment uses the `github-pages` environment. Package
publishing uses the `publish` environment. Because npm Trusted Publishing can
only be configured after a package exists, bootstrap the first release with a
temporary `NPM_TOKEN` environment secret. Then configure the npm trusted
publisher for `heliannuuthus/ui`, workflow `ci.yml`, and environment `publish`,
and remove the token.

The caller workflow is generated by the workspace `cicd-harness`. Reusable
logic belongs in Hephaestus rather than repository-local workflow steps.
