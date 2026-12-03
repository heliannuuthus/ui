import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { OTPInput, OTPInputContext } from 'input-otp';
import { MinusIcon } from 'lucide-react';

import { cn } from '../lib/utils';
import { InputGroup } from './internal/input-group';
import {
  mergeIds,
  registerFormControl,
  useMergedRefs,
  useFormControl,
} from './internal/form-control';
import { useComponentDefaults } from './provider';
import { InputNumber } from './internal/input-number';

type InputOTPVariant = 'connected' | 'separated';

type InputClasses = {
  after?: string;
  before?: string;
  input?: string;
  prefix?: string;
  suffix?: string;
};

type InputStyles = {
  [Slot in keyof InputClasses]?: React.CSSProperties;
};

type InputProps = Omit<React.ComponentProps<'input'>, 'prefix'> & {
  after?: React.ReactNode;
  before?: React.ReactNode;
  classes?: InputClasses;
  prefix?: React.ReactNode;
  styles?: InputStyles;
  suffix?: React.ReactNode;
};

type InputOTPProps = Omit<
  React.ComponentProps<typeof OTPInput>,
  | 'children'
  | 'className'
  | 'containerClassName'
  | 'maxLength'
  | 'render'
  | 'type'
  | 'pasteTransformer'
  | 'noScriptCSSFallback'
  | 'textAlign'
> & {
  paste?: React.ComponentProps<typeof OTPInput>['pasteTransformer'];
  noscript?: React.ComponentProps<typeof OTPInput>['noScriptCSSFallback'];
  align?: React.ComponentProps<typeof OTPInput>['textAlign'];
  variant?: InputOTPVariant;
  maxLength?: number;
  className?: string;
};

type InputOTPProviderDefaults = Pick<InputOTPProps, 'variant'>;

type TextAreaProps = React.ComponentProps<'textarea'>;

const InputOTPShapeContext = React.createContext<InputOTPVariant>('connected');

const OTPGroup = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const shape = React.useContext(InputOTPShapeContext);

  return (
    <div
      data-slot="input-otp-group"
      data-shape={shape}
      className={cn(
        'flex items-center has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40',
        shape === 'connected' && 'rounded-lg',
        shape === 'separated' && 'gap-3',
        className
      )}
      {...props}
    />
  );
};

const OTPSlot = ({
  index,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  index: number;
}) => {
  const inputOTPContext = React.useContext(OTPInputContext);
  const shape = React.useContext(InputOTPShapeContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      data-shape={shape}
      className={cn(
        'relative flex size-10 items-center justify-center bg-background text-sm transition-[color,box-shadow,background-color,border-color] outline-none aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-primary data-[active=true]:ring-3 data-[active=true]:ring-primary/20 data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40',
        shape === 'connected' &&
          'border-y border-r border-input first:rounded-l-lg first:border-l last:rounded-r-lg',
        shape === 'separated' && 'rounded-lg border border-input',
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-4 w-px animate-caret-blink bg-foreground duration-1000" />
        </div>
      )}
    </div>
  );
};

const OTPSeparator = () => {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex items-center [&_svg:not([class*='size-'])]:size-4"
      role="separator"
    >
      <MinusIcon />
    </div>
  );
};

const OTPField = ({
  className,
  maxLength = 6,
  variant: variantProp,
  autoComplete = 'one-time-code',
  defaultValue,
  disabled,
  id,
  name,
  onBlur,
  onChange,
  ref,
  required,
  value,
  paste,
  noscript,
  align,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: InputOTPProps) => {
  const defaults = useComponentDefaults('Input');
  const variant = variantProp ?? defaults.OTP?.variant ?? 'connected';
  const formControl = useFormControl<string>();
  const inputRef = useMergedRefs(
    ref,
    formControl?.ref as React.Ref<HTMLInputElement> | undefined
  );
  const slotCount = Number.isFinite(maxLength)
    ? Math.max(1, Math.floor(maxLength))
    : 6;
  const slots = Array.from({ length: slotCount }, (_, index) => index);
  const splitIndex = Math.ceil(slotCount / 2);
  const shape = variant === 'separated' ? 'separated' : 'connected';

  const renderSlots = (indices: number[]) =>
    indices.map((index) => <OTPSlot key={index} index={index} />);

  return (
    <InputOTPShapeContext.Provider value={shape}>
      <OTPInput
        {...props}
        pasteTransformer={paste}
        noScriptCSSFallback={noscript}
        textAlign={align}
        autoComplete={autoComplete}
        aria-describedby={mergeIds(
          ariaDescribedBy,
          formControl?.descriptionId,
          formControl?.messageId
        )}
        aria-invalid={ariaInvalid ?? formControl?.invalid}
        className="disabled:cursor-not-allowed"
        containerClassName={cn(
          'cn-input-otp flex w-full items-center justify-center gap-3 has-disabled:opacity-50',
          className
        )}
        data-slot="input-otp"
        data-variant={variant}
        defaultValue={formControl ? undefined : defaultValue}
        disabled={disabled || formControl?.disabled}
        id={id ?? formControl?.controlId}
        maxLength={slotCount}
        name={formControl?.name ?? name}
        onBlur={(event) => {
          onBlur?.(event);
          formControl?.onBlur();
        }}
        onChange={(nextValue) => {
          onChange?.(nextValue);
          formControl?.onChange(nextValue);
        }}
        ref={inputRef}
        required={required || formControl?.required}
        spellCheck={false}
        value={formControl ? (formControl.value ?? '') : value}
      >
        {variant === 'connected' && slotCount > 1 ? (
          <>
            <OTPGroup>{renderSlots(slots.slice(0, splitIndex))}</OTPGroup>
            <OTPSeparator />
            <OTPGroup>{renderSlots(slots.slice(splitIndex))}</OTPGroup>
          </>
        ) : (
          <OTPGroup>{renderSlots(slots)}</OTPGroup>
        )}
      </OTPInput>
    </InputOTPShapeContext.Provider>
  );
};

const InputRoot = (inputProps: InputProps) => {
  const formControl = useFormControl<
    string | number | readonly string[] | undefined
  >();
  const {
    after,
    before,
    className,
    classes,
    defaultValue,
    disabled,
    id,
    name,
    onBlur,
    onChange,
    prefix,
    ref,
    required,
    style,
    styles,
    suffix,
    type,
    value,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...props
  } = inputProps;
  const inputRef = useMergedRefs(
    ref,
    formControl?.ref as React.Ref<HTMLInputElement> | undefined
  );
  const hasDecoration =
    after != null || before != null || prefix != null || suffix != null;
  const controlProps: React.ComponentProps<'input'> = {
    ...props,
    'aria-describedby': mergeIds(
      ariaDescribedBy,
      formControl?.descriptionId,
      formControl?.messageId
    ),
    'aria-invalid': ariaInvalid ?? formControl?.invalid,
    defaultValue: formControl ? undefined : defaultValue,
    disabled: disabled || formControl?.disabled,
    id: id ?? formControl?.controlId,
    name: formControl?.name ?? name,
    onBlur: (event) => {
      onBlur?.(event);
      formControl?.onBlur();
    },
    onChange: (event) => {
      onChange?.(event);
      formControl?.onChange(event.target.value);
    },
    ref: inputRef,
    required: required || formControl?.required,
    type,
    value: formControl ? (formControl.value ?? '') : value,
  };

  if (hasDecoration) {
    return (
      <InputGroup className={className} style={style}>
        {before != null ? (
          <InputGroup.Addon
            align="block-start"
            className={classes?.before}
            style={styles?.before}
          >
            {before}
          </InputGroup.Addon>
        ) : null}
        {prefix != null ? (
          <InputGroup.Addon
            align="inline-start"
            className={classes?.prefix}
            style={styles?.prefix}
          >
            {prefix}
          </InputGroup.Addon>
        ) : null}
        <InputGroup.Input
          {...controlProps}
          className={classes?.input}
          style={styles?.input}
        />
        {suffix != null ? (
          <InputGroup.Addon
            align="inline-end"
            className={classes?.suffix}
            style={styles?.suffix}
          >
            {suffix}
          </InputGroup.Addon>
        ) : null}
        {after != null ? (
          <InputGroup.Addon
            align="block-end"
            className={classes?.after}
            style={styles?.after}
          >
            {after}
          </InputGroup.Addon>
        ) : null}
      </InputGroup>
    );
  }

  return (
    <InputPrimitive
      {...controlProps}
      data-slot="input"
      className={cn(
        'h-9 w-full min-w-0 rounded-3xl border border-input bg-background px-3 py-1 text-base transition-[color,box-shadow,background-color,border-color] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground hover:border-primary/35 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        className
      )}
      style={style}
    />
  );
};

const TextArea = ({
  className,
  defaultValue,
  disabled,
  id,
  name,
  onBlur,
  onChange,
  ref,
  required,
  value,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: TextAreaProps) => {
  const formControl = useFormControl<string | undefined>();
  const textAreaRef = useMergedRefs(
    ref,
    formControl?.ref as React.Ref<HTMLTextAreaElement> | undefined
  );

  return (
    <textarea
      {...props}
      aria-describedby={mergeIds(
        ariaDescribedBy,
        formControl?.descriptionId,
        formControl?.messageId
      )}
      aria-invalid={ariaInvalid ?? formControl?.invalid}
      data-slot="textarea"
      defaultValue={formControl ? undefined : defaultValue}
      disabled={disabled || formControl?.disabled}
      id={id ?? formControl?.controlId}
      name={formControl?.name ?? name}
      onBlur={(event) => {
        onBlur?.(event);
        formControl?.onBlur();
      }}
      onChange={(event) => {
        onChange?.(event);
        formControl?.onChange(event.target.value);
      }}
      ref={textAreaRef}
      required={required || formControl?.required}
      value={formControl ? (formControl.value ?? '') : value}
      className={cn(
        'flex field-sizing-content min-h-16 w-full resize-none rounded-2xl border border-input bg-background px-3 py-3 text-base transition-[color,box-shadow,background-color,border-color] outline-none placeholder:text-muted-foreground hover:border-primary/35 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        className
      )}
    />
  );
};

const Input = Object.assign(InputRoot, {
  Number: InputNumber,
  OTP: OTPField,
  TextArea,
});

registerFormControl(InputRoot);
registerFormControl(OTPField);
registerFormControl(TextArea);

export { Input };
export type {
  InputClasses,
  InputOTPVariant,
  InputOTPProps,
  InputOTPProviderDefaults,
  InputProps,
  InputStyles,
  TextAreaProps,
};
export type {
  InputNumberClasses,
  InputNumberControls,
  InputNumberProps,
  InputNumberProviderDefaults,
  InputNumberSize,
  InputNumberStyles,
} from './internal/input-number';
