import type * as React from 'react';

/**
 * Shared disabled state capability for interactive components and options.
 */
interface DisabledProps {
  disabled?: boolean;
}

/**
 * Controlled and uncontrolled value capability.
 *
 * `TChangeValue` defaults to `TValue` and can be specified separately when
 * `onChange` emits a narrower or wider type than `value`. `TDefaultValue`
 * defaults to `TValue` and can be specified separately when controlled `value`
 * accepts `null` while `defaultValue` does not.
 */
interface ControlledValueProps<
  TValue,
  TChangeValue = TValue,
  TDefaultValue = TValue,
> {
  defaultValue?: TDefaultValue;
  onChange?: (value: TChangeValue) => void;
  value?: TValue;
}

/**
 * Controlled and uncontrolled boolean checked capability for controls such as
 * Checkbox and Switch.
 */
interface ControlledCheckedProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}

/**
 * Controlled and uncontrolled open-state capability for disclosure and popup
 * components.
 */
interface OpenStateProps {
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
}

/**
 * Layout orientation shared by horizontal/vertical controls and containers.
 */
type Orientation = 'horizontal' | 'vertical';

/**
 * Shared layout orientation capability.
 */
interface OrientationProps<TOrientation extends string = Orientation> {
  orientation?: TOrientation;
}

/**
 * Semantic slot key excluding the reserved `root` target, which always belongs
 * to top-level `className` and `style`.
 */
type SemanticSlotKey<TSlot extends string> = Exclude<TSlot, 'root'>;

/**
 * Semantic class map for internal component slots.
 */
type SemanticSlotClasses<TSlot extends string> = Partial<
  Record<SemanticSlotKey<TSlot>, string>
>;

/**
 * Semantic inline style map for internal component slots.
 */
type SemanticSlotStyles<TSlot extends string> = Partial<
  Record<SemanticSlotKey<TSlot>, React.CSSProperties>
>;

/**
 * Paired semantic slot styling capability enforcing matching `classes` and
 * `styles` keys without repeating the root target.
 */
interface SemanticStyleProps<TSlot extends string> {
  classes?: SemanticSlotClasses<TSlot>;
  styles?: SemanticSlotStyles<TSlot>;
}

/**
 * Native intrinsic element props based on `React.ComponentProps<TElement>`,
 * with explicit conflict omission checked against the element's own keys.
 */
type NativeElementProps<
  TElement extends keyof React.JSX.IntrinsicElements,
  TOmitted extends keyof React.ComponentProps<TElement> = never,
> = Omit<React.ComponentProps<TElement>, TOmitted>;

export type {
  ControlledCheckedProps,
  ControlledValueProps,
  DisabledProps,
  NativeElementProps,
  OpenStateProps,
  Orientation,
  OrientationProps,
  SemanticSlotClasses,
  SemanticSlotKey,
  SemanticSlotStyles,
  SemanticStyleProps,
};
