import * as React from 'react';
import { ClockIcon, MoveRightIcon } from 'lucide-react';

import { cn } from '../../lib/utils';
import type {
  ControlledValueProps,
  SemanticSlotClasses,
  SemanticSlotStyles,
  SemanticStyleProps,
} from '../../types/props';
import { Input } from '../input';
import { PickerRoot, type PickerRangeValue } from './date-picker-shared';
import {
  FormControlBoundary,
  mergeIds,
  registerFormControl,
  useFormControl,
  useMergedRefs,
} from './form-control';

type TimeRangePickerSlot = 'end' | 'separator' | 'start';
type TimeRangePickerClasses = SemanticSlotClasses<TimeRangePickerSlot>;
type TimeRangePickerStyles = SemanticSlotStyles<TimeRangePickerSlot>;

type TimeInputProps = Pick<
  React.ComponentProps<'input'>,
  | 'aria-describedby'
  | 'aria-invalid'
  | 'aria-label'
  | 'autoComplete'
  | 'disabled'
  | 'id'
  | 'max'
  | 'min'
  | 'name'
  | 'onBlur'
  | 'required'
>;

interface TimePickerProps
  extends TimeInputProps, ControlledValueProps<string, string | undefined> {
  className?: string;
  minuteStep?: number;
  ref?: React.Ref<HTMLInputElement>;
  style?: React.CSSProperties;
}

interface TimeRangePickerProps
  extends
    Omit<TimePickerProps, 'defaultValue' | 'onChange' | 'ref' | 'value'>,
    ControlledValueProps<
      PickerRangeValue<string>,
      PickerRangeValue<string> | undefined
    >,
    SemanticStyleProps<TimeRangePickerSlot> {
  inputRef?: React.Ref<HTMLInputElement>;
  labels?: readonly [string, string];
}

const TimePicker = ({
  value,
  defaultValue,
  onChange,
  ref,
  minuteStep = 1,
  disabled,
  required,
  id,
  name,
  onBlur,
  className,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: TimePickerProps) => {
  const formControl = useFormControl<string | undefined>();

  const controlRef = useMergedRefs(
    ref,
    formControl?.ref as React.Ref<HTMLInputElement> | undefined
  );

  const [uncontrolledValue, setUncontrolledValue] =
    React.useState(defaultValue);

  const selectedValue = formControl
    ? formControl.value
    : value === undefined
      ? uncontrolledValue
      : value;
  const handleChange = (nextValue: string | undefined) => {
    if (!formControl && value === undefined) setUncontrolledValue(nextValue);

    onChange?.(nextValue);

    formControl?.onChange(nextValue);
  };

  return (
    <FormControlBoundary>
      <Input
        {...props}
        aria-describedby={mergeIds(
          ariaDescribedBy,
          formControl?.descriptionId,
          formControl?.messageId
        )}
        aria-invalid={ariaInvalid ?? formControl?.invalid}
        className={cn('w-44', className)}
        disabled={disabled || formControl?.disabled}
        id={id ?? formControl?.controlId}
        name={formControl?.name ?? name}
        onBlur={(event) => {
          onBlur?.(event);

          formControl?.onBlur();
        }}
        onInput={(event) =>
          handleChange(event.currentTarget.value || undefined)
        }
        prefix={<ClockIcon />}
        ref={controlRef}
        required={required || formControl?.required}
        step={minuteStep * 60}
        type="time"
        value={selectedValue ?? ''}
      />
    </FormControlBoundary>
  );
};

const TimeRangePicker = ({
  value,
  defaultValue,
  onChange,
  labels,
  inputRef,
  minuteStep = 1,
  disabled,
  required,
  id,
  name,
  onBlur,
  className,
  style,
  classes,
  styles,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  'aria-label': ariaLabel,
  ...props
}: TimeRangePickerProps) => {
  const formControl = useFormControl<PickerRangeValue<string> | undefined>();

  const startRef = useMergedRefs(
    inputRef,
    formControl?.ref as React.Ref<HTMLInputElement> | undefined
  );

  const [uncontrolledValue, setUncontrolledValue] =
    React.useState(defaultValue);

  const selectedValue = formControl
    ? formControl.value
    : value === undefined
      ? uncontrolledValue
      : value;
  const setValue = (nextValue: PickerRangeValue<string>) => {
    const normalized = nextValue[0] || nextValue[1] ? nextValue : undefined;
    if (!formControl && value === undefined) setUncontrolledValue(normalized);

    onChange?.(normalized);

    formControl?.onChange(normalized);
  };
  const isDisabled = disabled || formControl?.disabled;
  const resolvedLabels = labels ?? ['Start time', 'End time'];
  const describedBy = mergeIds(
    ariaDescribedBy,
    formControl?.descriptionId,
    formControl?.messageId
  );

  return (
    <PickerRoot
      aria-label={ariaLabel}
      className={cn(
        'items-center gap-2 rounded-3xl border border-input bg-background px-3 transition-[color,box-shadow,border-color] has-focus-visible:border-primary has-focus-visible:ring-3 has-focus-visible:ring-primary/20',
        isDisabled && 'cursor-not-allowed bg-muted/50 opacity-60',
        className
      )}
      role="group"
      style={style}
    >
      <FormControlBoundary>
        <input
          {...props}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid ?? formControl?.invalid}
          aria-label={resolvedLabels[0]}
          className={cn(
            'h-9 min-w-0 flex-1 bg-transparent text-sm outline-none disabled:cursor-not-allowed',
            classes?.start
          )}
          disabled={isDisabled}
          id={id ?? formControl?.controlId}
          name={name ? `${name}-start` : formControl?.name}
          onBlur={(event) => {
            onBlur?.(event);

            formControl?.onBlur();
          }}
          onInput={(event) =>
            setValue([
              event.currentTarget.value || undefined,
              selectedValue?.[1],
            ])
          }
          ref={startRef}
          required={required || formControl?.required}
          step={minuteStep * 60}
          style={styles?.start}
          type="time"
          value={selectedValue?.[0] ?? ''}
        />
        <MoveRightIcon
          aria-hidden="true"
          className={cn(
            'size-4 shrink-0 text-muted-foreground',
            classes?.separator
          )}
          style={styles?.separator}
        />
        <input
          {...props}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid ?? formControl?.invalid}
          aria-label={resolvedLabels[1]}
          className={cn(
            'h-9 min-w-0 flex-1 bg-transparent text-sm outline-none disabled:cursor-not-allowed',
            classes?.end
          )}
          disabled={isDisabled}
          id={id ? `${id}-end` : undefined}
          name={name ? `${name}-end` : undefined}
          onBlur={(event) => {
            onBlur?.(event);

            formControl?.onBlur();
          }}
          onInput={(event) =>
            setValue([
              selectedValue?.[0],
              event.currentTarget.value || undefined,
            ])
          }
          required={required || formControl?.required}
          step={minuteStep * 60}
          style={styles?.end}
          type="time"
          value={selectedValue?.[1] ?? ''}
        />
      </FormControlBoundary>
    </PickerRoot>
  );
};

registerFormControl(TimePicker);
registerFormControl(TimeRangePicker);

export {
  TimePicker,
  TimeRangePicker,
  type TimePickerProps,
  type TimeRangePickerClasses,
  type TimeRangePickerProps,
  type TimeRangePickerStyles,
};
