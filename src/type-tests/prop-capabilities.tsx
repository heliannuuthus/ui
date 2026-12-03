import type * as React from 'react';

import {
  Accordion,
  Collapsible,
  Radio,
  Segmented,
  Switch,
  type AccordionItem,
  type AccordionProps,
  type CollapsibleClasses,
  type CollapsibleProps,
  type CollapsibleStyles,
  type ControlledCheckedProps,
  type ControlledValueProps,
  type DisabledProps,
  type NativeElementProps,
  type OpenStateProps,
  type Orientation,
  type OrientationProps,
  type RadioClasses,
  type RadioGroupProps,
  type RadioOption,
  type RadioProps,
  type RadioStyles,
  type SegmentedClasses,
  type SegmentedProps,
  type SegmentedStyles,
  type SemanticSlotClasses,
  type SemanticSlotKey,
  type SemanticSlotStyles,
  type SemanticStyleProps,
  type SwitchProps,
} from '../index';

const accordionItems: readonly AccordionItem[] = [
  {
    content: 'Capability composition avoids monolithic BaseProps.',
    title: 'Composition',
    value: 'composition',
  },
  {
    content: 'Disabled items inherit DisabledProps cleanly.',
    disabled: true,
    title: 'Disabled',
    value: 'disabled',
  },
];

const billingOptions = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' },
] as const;

const viewOptions = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
] as const;

const windowOptions = [7, 30, 90] as const;

// Verify capability type composition in a custom generic component.
type CustomSlot = 'indicator' | 'item';

interface CustomSelectorProps<Value extends string>
  extends
    NativeElementProps<'div', 'children' | 'defaultValue' | 'onChange'>,
    DisabledProps,
    OrientationProps,
    ControlledValueProps<NoInfer<Value>>,
    SemanticStyleProps<CustomSlot> {
  items: readonly Value[];
}

const CustomSelector = <Value extends string>(
  _props: CustomSelectorProps<Value>
) => null;

// Verify asymmetric ControlledValueProps variants.
type NullableDateControlProps = ControlledValueProps<Date, Date | undefined>;
type MultiSelectionProps<T extends string> = ControlledValueProps<
  readonly T[],
  T[]
>;

const nullableDateControl: NullableDateControlProps = {
  defaultValue: new Date(),
  onChange: (date) => {
    const _iso: string | undefined = date?.toISOString();
    void _iso;
  },
  value: new Date(),
};

const multiSelection: MultiSelectionProps<'a' | 'b'> = {
  defaultValue: ['a'],
  onChange: (values) => {
    const _first: 'a' | 'b' | undefined = values[0];
    void _first;
  },
  value: ['a', 'b'] as const,
};

// Verify exported component slot types and exact slot shapes.
const radioClasses: RadioClasses = { control: 'c', label: 'l' };
const radioStyles: RadioStyles = { control: { opacity: 0.9 } };
const segmentedClasses: SegmentedClasses = {
  indicator: 'i',
  item: 'item',
  label: 'label',
};
const segmentedStyles: SegmentedStyles = { item: { minWidth: 64 } };
const collapsibleClasses: CollapsibleClasses = {
  content: 'content',
  header: 'header',
};
const collapsibleStyles: CollapsibleStyles = {
  header: { gap: 8 },
};

const orientationValue: Orientation = 'horizontal';
const checkedCapability: ControlledCheckedProps = {
  checked: true,
  defaultChecked: false,
  onChange: (checked) => {
    const _flag: boolean = checked;
    void _flag;
  },
};
const openCapability: OpenStateProps = {
  defaultOpen: false,
  onOpenChange: (open) => {
    const _isOpen: boolean = open;
    void _isOpen;
  },
  open: true,
};
const customClasses: SemanticSlotClasses<'item' | 'root'> = { item: 'item' };
const customStyles: SemanticSlotStyles<'item' | 'root'> = {
  item: { display: 'flex' },
};
const allowedSlotKey: SemanticSlotKey<'header' | 'root'> = 'header';

// Verify exported component props types remain structurally usable.
const accordionPropsCheck: AccordionProps = {
  defaultValue: ['composition'],
  disabled: false,
  id: 'acc-1',
  items: accordionItems,
  onChange: (values) => {
    const _list: string[] = values;
    void _list;
  },
  value: ['composition'],
};
const radioPropsCheck: RadioProps<'a' | 'b'> = {
  classes: radioClasses,
  disabled: false,
  htmlFor: 'radio-a',
  styles: radioStyles,
  value: 'a',
};
const radioGroupPropsCheck: RadioGroupProps<'monthly' | 'yearly'> = {
  defaultValue: 'monthly',
  disabled: false,
  onChange: (plan) => {
    const _plan: 'monthly' | 'yearly' = plan;
    void _plan;
  },
  options: billingOptions,
  orientation: orientationValue,
  value: 'yearly',
};
const radioOptionCheck: RadioOption<'monthly' | 'yearly'> = {
  disabled: true,
  label: 'Monthly',
  value: 'monthly',
};
const segmentedPropsCheck: SegmentedProps<'day' | 'week' | 'month'> = {
  classes: segmentedClasses,
  defaultValue: 'day',
  disabled: false,
  onChange: (view) => {
    const _view: 'day' | 'week' | 'month' = view;
    void _view;
  },
  options: viewOptions,
  orientation: 'horizontal',
  styles: segmentedStyles,
  value: null,
};
const switchPropsCheck: SwitchProps = {
  checked: true,
  defaultChecked: false,
  disabled: false,
  id: 'switch-1',
  onChange: (checked) => {
    const _checked: boolean = checked;
    void _checked;
  },
};
const collapsiblePropsCheck: CollapsibleProps = {
  classes: collapsibleClasses,
  content: 'Body',
  defaultOpen: true,
  disabled: false,
  id: 'collapsible-1',
  onOpenChange: (open) => {
    const _open: boolean = open;
    void _open;
  },
  open: false,
  styles: collapsibleStyles,
};

export const PropCapabilitiesTypeTest = () => {
  const handleNativeDivChange: React.FormEventHandler<HTMLDivElement> = () =>
    undefined;
  const handleNativeSpanChange: React.FormEventHandler<HTMLSpanElement> = () =>
    undefined;

  return (
    <>
      {/* Uncontrolled & controlled Accordion */}
      <Accordion
        defaultValue={['composition']}
        id="accordion-uncontrolled"
        items={accordionItems}
      />
      <Accordion
        disabled
        items={accordionItems}
        onChange={(values) => {
          const _first: string | undefined = values[0];
          void _first;
        }}
        value={['composition']}
      />
      {/* @ts-expect-error Native div onChange event handler conflicts with Accordion onChange. */}
      <Accordion items={accordionItems} onChange={handleNativeDivChange} />
      {/* @ts-expect-error Accordion defaultValue expects string[], not a native string. */}
      <Accordion defaultValue="composition" items={accordionItems} />

      {/* Generic inference + controlled/uncontrolled Radio.Group */}
      <Radio.Group
        onChange={(value) => {
          const _plan: 'monthly' | 'yearly' = value;
          void _plan;
        }}
        options={billingOptions}
        orientation="vertical"
      />
      <Radio.Group<'monthly' | 'yearly'>
        defaultValue="monthly"
        disabled
        onChange={(value) => {
          const _plan: 'monthly' | 'yearly' = value;
          void _plan;
        }}
        options={billingOptions}
        value="yearly"
      />
      <Radio.Group<'monthly' | 'yearly'>
        options={billingOptions}
        // @ts-expect-error Value must match option literal union.
        value="weekly"
      />
      <Radio.Group<'monthly' | 'yearly'>
        // @ts-expect-error defaultValue must match option literal union.
        defaultValue="weekly"
        options={billingOptions}
      />
      {/* @ts-expect-error Native div onChange handler conflicts with Radio.Group onChange. */}
      <Radio.Group onChange={handleNativeDivChange} options={billingOptions} />

      {/* Generic inference + asymmetric nullable value on Segmented */}
      <Segmented
        classes={segmentedClasses}
        defaultValue="day"
        options={viewOptions}
        styles={segmentedStyles}
      />
      <Segmented
        onChange={(value) => {
          const _view: 'day' | 'week' | 'month' = value;
          void _view;
        }}
        options={viewOptions}
        value={null}
      />
      <Segmented
        defaultValue={7}
        onChange={(days) => {
          const _days: 7 | 30 | 90 = days;
          void _days;
        }}
        options={windowOptions}
        value={30}
      />
      <Segmented
        // @ts-expect-error defaultValue does not accept null even when controlled value does.
        defaultValue={null}
        options={viewOptions}
      />
      <Segmented<'day' | 'week' | 'month'>
        options={viewOptions}
        // @ts-expect-error Value must match option literal union.
        value="quarter"
      />
      {/* @ts-expect-error Native div onChange handler conflicts with Segmented onChange. */}
      <Segmented onChange={handleNativeDivChange} options={viewOptions} />

      {/* Controlled & uncontrolled Switch */}
      <Switch defaultChecked id="switch-uncontrolled" />
      <Switch
        checked
        disabled
        onChange={(checked) => {
          const _checked: boolean = checked;
          void _checked;
        }}
      />
      {/* @ts-expect-error Native span onChange handler conflicts with Switch onChange. */}
      <Switch onChange={handleNativeSpanChange} />

      {/* Controlled & uncontrolled Collapsible */}
      <Collapsible content="Body" defaultOpen />
      <Collapsible
        classes={collapsibleClasses}
        content="Body"
        disabled
        onOpenChange={(open) => {
          const _open: boolean = open;
          void _open;
        }}
        open
        styles={collapsibleStyles}
      />

      {/* Custom generic component composed from public capability types */}
      <CustomSelector
        classes={{ indicator: 'ind', item: 'it' }}
        defaultValue="alpha"
        disabled={false}
        id="custom-selector"
        items={['alpha', 'beta'] as const}
        onChange={(value) => {
          const _selected: 'alpha' | 'beta' = value;
          void _selected;
        }}
        orientation="horizontal"
        styles={{ item: { padding: 4 } }}
        value="beta"
      />
      <CustomSelector
        items={['alpha', 'beta'] as const}
        // @ts-expect-error Value must match inferred literal union from items.
        value="gamma"
      />
    </>
  );
};

// Negative type checks for NativeElementProps and SemanticStyleProps.
// @ts-expect-error NativeElementProps rejects keys that do not exist on the element.
type InvalidOmittedKey = NativeElementProps<'div', 'notARealDivProp'>;

const invalidSlotClasses: SemanticSlotClasses<'item' | 'root'> = {
  // @ts-expect-error SemanticSlotClasses always excludes the reserved root slot.
  root: 'root-class',
};
const invalidSlotStyles: SemanticSlotStyles<'item' | 'root'> = {
  // @ts-expect-error SemanticSlotStyles always excludes the reserved root slot.
  root: { padding: 0 },
};

void nullableDateControl;
void multiSelection;
void checkedCapability;
void openCapability;
void customClasses;
void customStyles;
void allowedSlotKey;
void accordionPropsCheck;
void radioPropsCheck;
void radioGroupPropsCheck;
void radioOptionCheck;
void segmentedPropsCheck;
void switchPropsCheck;
void collapsiblePropsCheck;
void invalidSlotClasses;
void invalidSlotStyles;
type _KeepInvalidOmittedKey = InvalidOmittedKey;
export type { _KeepInvalidOmittedKey };
