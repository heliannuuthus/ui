# Component Prop Capability Types

Status: Implemented

This document records the audit of repeated component prop patterns in
`@heliannuuthus/ui`, defines the reusable prop capability types, and documents
the package's conventions for `interface`, `type`, `class`, naming, and exports.

## Goals

- Eliminate copy-pasted prop definitions for recurring cross-component
  capabilities without introducing a monolithic `BaseProps`.
- Keep every capability type small, cohesive, and single-responsibility.
- Preserve strict native DOM attribute typing via `React.ComponentProps<'el'>`
  with compile-time checked conflict omission.
- Keep generic type inference accurate across composed component prop types.
- Establish consistent conventions for `interface`, `type`, and `class` across
  the repository.

## Non-goals

- Creating a catch-all `BaseProps` that bundles unrelated props (`disabled`,
  `size`, `variant`, `loading`, etc.) onto every component.
- Unifying component-specific visual scales such as `size` or `variant`.
- Pushing runtime component logic or business state into shared type utilities.

## Audit of Repeated Component Props

Audited across all 59 component modules (89 public component and compound-part
entries exported from `src/index.ts`):

| Pattern | Public entries | Consistent contract? | Decision |
| --- | ---: | --- | --- |
| Native element props (`React.ComponentProps<'el'>` + `Omit`) | 44 direct / 20 with `Omit` (6 legacy `ComponentPropsWithoutRef` / `*HTMLAttributes`) | Yes | Extract `NativeElementProps<TElement, TOmitted>` |
| `classes` + `styles` paired semantic slots | 30 | Yes (`AGENTS.md` enforces exact slot parity and forbids `root`) | Extract `SemanticSlotKey`, `SemanticSlotClasses`, `SemanticSlotStyles`, `SemanticStyleProps` |
| `disabled?: boolean` | 30 (+ option/item types) | Yes | Extract `DisabledProps` |
| `value` / `defaultValue` / `onChange` | 15 non-native controls (plus native inputs) | Yes, with occasional asymmetric `onChange` / `defaultValue` types | Extract `ControlledValueProps<TValue, TChangeValue, TDefaultValue>` |
| `checked` / `defaultChecked` / `onChange` | 2 (`Checkbox`, `Switch`) | Yes (`AGENTS.md` mandates `onChange` for boolean controls) | Extract `ControlledCheckedProps` |
| `open` / `defaultOpen` / `onOpenChange` | 8 (`AlertDialog`, `Collapsible`, `ContextMenu`, `Dialog`, `Drawer`, `DropdownMenu`, `Popover`, `Tooltip`) | Yes (previously private in `src/components/internal/public-types.ts`) | Promote `OpenStateProps` to `src/types/props.ts` |
| `orientation?: 'horizontal' \| 'vertical'` | 12 | Yes (with rare extension such as `'responsive'`) | Extract `Orientation` and `OrientationProps<TOrientation>` |
| `size` | 17 | No — 12 distinct scales (`Button`, `AlertDialog`, `Avatar`, `Counter`, `Pagination`, `Segmented`, `Spinner`, `Typography.Text`, native `<input size={number}>`, etc.) | Keep component-owned; do **not** generalize |
| `variant` | 13 | No — 11 distinct visual variant sets (often derived from CVA `VariantProps`) | Keep component-owned; do **not** generalize |
| `readOnly` / `required` | 10 / 18 | Mostly form controls; native `<input>` / `<textarea>` already inherit them from `React.ComponentProps` | Keep explicit on controls rather than multiplying trivial single-boolean interfaces or creating a bloated `FormControlProps` |
| `loading` | 1 (`Table`) | Single component | Keep component-owned |

## Capability Types

All reusable prop capability types live in `src/types/props.ts` and are
re-exported as type-only exports from `src/index.ts` (`@heliannuuthus/ui`):

- `DisabledProps` (`interface`): `{ disabled?: boolean }`.
- `ControlledValueProps<TValue, TChangeValue = TValue, TDefaultValue = TValue>`
  (`interface`): `{ value?: TValue; defaultValue?: TDefaultValue; onChange?: (value: TChangeValue) => void }`.
  - Default single-parameter form covers symmetric controls such as `Accordion`
    (`ControlledValueProps<string[]>`) and `Radio.Group`
    (`ControlledValueProps<Value>`).
  - Optional second/third type parameters cover asymmetric controls such as
    `Segmented` (`ControlledValueProps<Value | null, Value, Value>`),
    `DatePicker` (`ControlledValueProps<Date, Date | undefined>`), and
    `Toggle.Group` (`ControlledValueProps<readonly Value[], Value[]>`).
- `ControlledCheckedProps` (`interface`):
  `{ checked?: boolean; defaultChecked?: boolean; onChange?: (checked: boolean) => void }`.
- `OpenStateProps` (`interface`):
  `{ open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }`.
- `Orientation` (`type`) and `OrientationProps<TOrientation extends string = Orientation>`
  (`interface`): `'horizontal' | 'vertical'` and `{ orientation?: TOrientation }`.
- `SemanticSlotKey<TSlot>`, `SemanticSlotClasses<TSlot>`,
  `SemanticSlotStyles<TSlot>`, and `SemanticStyleProps<TSlot>` (`interface`):
  enforces paired `classes` and `styles` maps with identical slot keys and
  excludes `'root'` at the type level.
- `NativeElementProps<TElement, TOmitted = never>` (`type`):
  `Omit<React.ComponentProps<TElement>, TOmitted>` where `TOmitted` is
  constrained to `keyof React.ComponentProps<TElement>` so typos and stale
  omissions fail at compile time.

### Composition Example

```ts
import type {
  ControlledValueProps,
  DisabledProps,
  NativeElementProps,
  OrientationProps,
  SemanticSlotClasses,
  SemanticSlotStyles,
  SemanticStyleProps,
} from '../types/props';

type SegmentedSlot = 'indicator' | 'item' | 'label';
type SegmentedClasses = SemanticSlotClasses<SegmentedSlot>;
type SegmentedStyles = SemanticSlotStyles<SegmentedSlot>;

interface SegmentedProps<Value extends SegmentedValue = string>
  extends
    NativeElementProps<'div', 'children' | 'defaultValue' | 'onChange'>,
    DisabledProps,
    OrientationProps,
    ControlledValueProps<Value | null, Value, Value>,
    SemanticStyleProps<SegmentedSlot> {
  options: readonly (Value | SegmentedOption<Value>)[];
}
```

Using `interface ... extends NativeElementProps<...>` also catches missing
conflict omissions immediately at the component definition site: forgetting to
omit `'defaultValue'` or `'onChange'` from `'div'` produces a direct interface
extension error instead of silently intersecting incompatible types into
`never`.

## Reference Implementations

The following components validate every capability type and composition pattern:

- `src/components/accordion.tsx`: `NativeElementProps`, `DisabledProps`,
  `ControlledValueProps<string[]>`, plus `interface` root props intersected with
  a discriminated union (`AccordionPresenceProps`).
- `src/components/segmented.tsx`: generic `Value` inference with asymmetric
  `ControlledValueProps<Value | null, Value, Value>`, `DisabledProps`,
  `OrientationProps`, and `SemanticStyleProps`.
- `src/components/radio.tsx`: generic `Value` inference with symmetric
  `ControlledValueProps<Value>`, `DisabledProps`, `OrientationProps`,
  `NativeElementProps`, and `SemanticStyleProps`.
- `src/components/switch.tsx`: `NativeElementProps`, `DisabledProps`, and
  `ControlledCheckedProps`.
- `src/components/collapsible.tsx`: `NativeElementProps`, `DisabledProps`,
  `OpenStateProps`, and `SemanticStyleProps`.

## Naming and Exports

- **Naming**:
  - Capability prop contracts end with `Props` (`DisabledProps`,
    `ControlledValueProps`, `ControlledCheckedProps`, `OpenStateProps`,
    `OrientationProps`, `SemanticStyleProps`, `NativeElementProps`).
  - Component-specific public types keep their component-prefixed names
    (`SegmentedProps`, `SegmentedClasses`, `SegmentedStyles`, `RadioGroupProps`).
  - Slot unions remain local (`type SegmentedSlot = ...`) unless a component
    explicitly documents a public slot union.
- **Export location**:
  - Source of truth: `src/types/props.ts` (private build detail; never imported
    via subpath by consumers).
  - Public entry: re-exported with `export type { ... }` from `src/index.ts`
    (`@heliannuuthus/ui`), keeping the package strictly limited to `.` and
    `./styles.css` with zero runtime bundle overhead.
  - Popup-specific internal types (`DataAttributes`, `PopupAlign`, `PopupSide`,
    `PortalContainer`) live in `src/components/internal/public-types.ts` without
    compatibility re-exports.
- **Clean cutover**:
  - Do not keep compatibility re-exports, legacy aliases, or dual-path shims
    when moving or refactoring shared prop types; update all callers directly to
    the single source of truth.

## `interface`, `type`, and `class` Conventions

### When to use `interface`

Prefer `interface` for named object contracts:

- Component props (`interface SwitchProps extends ...`), when the contract is a
  plain object shape without top-level unions.
- Reusable prop capability contracts (`DisabledProps`, `ControlledValueProps`,
  `ControlledCheckedProps`, `OpenStateProps`, `OrientationProps`,
  `SemanticStyleProps`).
- Option, item, state, and configuration objects (`AccordionItem`,
  `RadioOption`, `AccordionIndicatorState`).

Benefits: cleaner diagnostics when `extends` catches conflicting native prop
keys, and clear distinction between object shapes and algebraic type expressions.

### When to use `type`

Use `type` for non-object or algebraic type expressions:

- Unions and discriminated unions (`Orientation`, `SegmentedValue`,
  `AccordionPresenceProps`, `ButtonProps = ButtonNativeProps | ButtonLinkProps`).
- Intersections combining an object interface with a union or external helper
  (`type AccordionProps = AccordionRootProps & AccordionPresenceProps`).
- Conditional and mapped types (`NativeElementProps`, `SemanticSlotKey`,
  `SemanticSlotClasses`, `SemanticSlotStyles`, `Pick<...>` provider defaults).
- Function signatures and tuple aliases (`RadioGap`, callback types).

### When to use `class`

Avoid `class` for React components, state containers, and type definitions:

- `@heliannuuthus/ui` targets React 19: author all UI primitives as function
  components receiving `ref` as a regular prop, and compose behavior via hooks
  and plain helper functions.
- Never use `class` merely to group static helpers or represent data shapes.
- Reserve `class` strictly for runtime boundaries where JavaScript or React
  explicitly requires a class (for example, a custom `Error` subclass with
  `instanceof` semantics, or a React `ErrorBoundary` implementing
  `getDerivedStateFromError` / `componentDidCatch`).

## Verification

Type-level contracts for conflict omission, generic inference, controlled and
uncontrolled states, and semantic slot exclusion are verified in
`src/type-tests/prop-capabilities.tsx` as part of `pnpm type-check`, alongside
`scripts/verify-semantic-styles.mjs` and `scripts/verify-package.mjs`.
