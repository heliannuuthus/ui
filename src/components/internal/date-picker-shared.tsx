import type * as React from 'react';
import { format, type Locale } from 'date-fns';
import { enUS, zhCN } from 'date-fns/locale';
import type { DateRange as DayPickerRange } from 'react-day-picker';

import { cn } from '../../lib/utils';

type PickerLocale = 'en' | 'zh';
type PickerRangeValue<Value> = readonly [Value | undefined, Value | undefined];

const localeData = (locale: PickerLocale) => (locale === 'en' ? enUS : zhCN);

const formattingLocale = (locale: Partial<Locale>, fallback: Locale) =>
  locale.formatLong && locale.localize ? (locale as Locale) : fallback;

const calendarRange = (
  value: PickerRangeValue<Date> | undefined
): DayPickerRange | undefined =>
  value ? { from: value[0], to: value[1] } : undefined;

const pickerRange = (
  value: DayPickerRange | undefined
): PickerRangeValue<Date> | undefined =>
  value ? [value.from, value.to] : undefined;

const timeValue = (date: Date | undefined) =>
  date ? format(date, 'HH:mm') : '';

const withTime = (date: Date, source: Date | undefined) => {
  const next = new Date(date);

  next.setHours(source?.getHours() ?? 0, source?.getMinutes() ?? 0, 0, 0);

  return next;
};

const withTimeValue = (date: Date | undefined, value: string) => {
  const next = date ? new Date(date) : new Date();

  const [hours = 0, minutes = 0] = value.split(':').map(Number);

  next.setHours(hours, minutes, 0, 0);

  return next;
};

const dateLabel = (
  value: Date | undefined,
  pattern: string,
  locale: Locale,
  placeholder: string
) => (value ? format(value, pattern, { locale }) : placeholder);

const rangeLabel = (
  value: PickerRangeValue<Date> | undefined,
  pattern: string,
  locale: Locale,
  placeholder: string
) => {
  if (!value?.[0]) return placeholder;
  const start = format(value[0], pattern, { locale });

  const end = value[1] ? format(value[1], pattern, { locale }) : '…';
  return `${start} – ${end}`;
};

const PickerRoot = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div
    data-slot="picker"
    className={cn('inline-flex max-w-full', className)}
    {...props}
  />
);

export {
  PickerRoot,
  calendarRange,
  dateLabel,
  formattingLocale,
  localeData,
  pickerRange,
  rangeLabel,
  timeValue,
  withTime,
  withTimeValue,
  type PickerLocale,
  type PickerRangeValue,
};
