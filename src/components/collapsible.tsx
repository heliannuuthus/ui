import * as React from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import type { VariantProps } from 'class-variance-authority';
import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react';

import { cn } from '../lib/utils';
import { buttonVariants, type ButtonNativeProps } from './button';
import type {
  DisabledProps,
  NativeElementProps,
  OpenStateProps,
  SemanticSlotClasses,
  SemanticSlotStyles,
  SemanticStyleProps,
} from '../types/props';
import { useComponentDefaults } from './provider';

type CollapsibleTriggerConfig = Omit<
  ButtonNativeProps,
  'children' | 'className' | 'href'
> &
  VariantProps<typeof buttonVariants> & {
    children?: React.ReactNode;
    indicator?: boolean | React.ReactNode;
  };

type CollapsibleProviderDefaults = Pick<
  CollapsibleTriggerConfig,
  'size' | 'variant'
>;

type CollapsibleSlot = 'content' | 'header';
type CollapsibleClasses = SemanticSlotClasses<CollapsibleSlot>;
type CollapsibleStyles = SemanticSlotStyles<CollapsibleSlot>;

interface CollapsibleProps
  extends
    NativeElementProps<'div', 'children' | 'content'>,
    DisabledProps,
    OpenStateProps,
    SemanticStyleProps<CollapsibleSlot> {
  content: React.ReactNode;
  footer?: React.ReactNode;
  header?: React.ReactNode;
  trigger?: CollapsibleTriggerConfig | null;
}

const Collapsible = ({
  className,
  classes,
  content,
  footer,
  header,
  styles,
  trigger,
  ...props
}: CollapsibleProps) => {
  const defaults = useComponentDefaults('Collapsible');
  const {
    children: triggerChildren,
    indicator = true,
    size: sizeProp,
    variant: variantProp,
    ...restTriggerProps
  } = trigger ?? {};
  const size = sizeProp ?? defaults.size ?? 'md';
  const variant = variantProp ?? defaults.variant ?? 'outline';
  const resolvedIndicator =
    indicator === true ? (
      triggerChildren == null ? (
        <ChevronDownIcon className="size-4" />
      ) : (
        <ChevronRightIcon className="size-4" />
      )
    ) : (
      indicator
    );

  return (
    <CollapsiblePrimitive.Root
      className={cn('group/collapsible', className)}
      data-slot="collapsible"
      {...props}
    >
      {triggerChildren != null ? (
        <div
          className={classes?.header}
          data-slot="collapsible-header"
          style={styles?.header}
        >
          {header}
          <CollapsiblePrimitive.Trigger
            className={buttonVariants({ size, variant })}
            data-slot="collapsible-trigger"
            {...restTriggerProps}
          >
            {triggerChildren}
            {resolvedIndicator !== false && resolvedIndicator != null ? (
              <span
                aria-hidden
                className="grid size-4 shrink-0 place-items-center text-current transition-transform duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-open/collapsible:rotate-90 motion-reduce:transition-none"
                data-slot="collapsible-trigger-indicator"
              >
                {resolvedIndicator}
              </span>
            ) : null}
          </CollapsiblePrimitive.Trigger>
        </div>
      ) : (
        <CollapsiblePrimitive.Trigger
          className={cn(
            'group/collapsible-trigger flex w-full items-center gap-3 px-4 py-3 text-left text-sm outline-none transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50',
            classes?.header
          )}
          data-slot="collapsible-header"
          style={styles?.header}
          {...restTriggerProps}
        >
          {header}
          {resolvedIndicator !== false && resolvedIndicator != null ? (
            <span
              aria-hidden
              className="ml-auto grid size-5 shrink-0 place-items-center text-muted-foreground transition-transform duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-open/collapsible:rotate-180 motion-reduce:transition-none"
              data-slot="collapsible-indicator"
            >
              {resolvedIndicator}
            </span>
          ) : null}
        </CollapsiblePrimitive.Trigger>
      )}
      <CollapsiblePrimitive.Panel
        className={cn(
          "h-(--collapsible-panel-height) origin-top overflow-hidden transition-[height,opacity,transform] duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[height,opacity,transform] [&[hidden]:not([hidden='until-found'])]:hidden data-ending-style:h-0 data-ending-style:-translate-y-1.5 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:-translate-y-1.5 data-starting-style:opacity-0 motion-reduce:transform-none motion-reduce:transition-none",
          classes?.content
        )}
        data-slot="collapsible-content"
        style={styles?.content}
      >
        {content}
      </CollapsiblePrimitive.Panel>
      {footer != null ? (
        <div
          className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm"
          data-slot="collapsible-footer"
        >
          {footer}
        </div>
      ) : null}
    </CollapsiblePrimitive.Root>
  );
};

export {
  Collapsible,
  type CollapsibleClasses,
  type CollapsibleProps,
  type CollapsibleProviderDefaults,
  type CollapsibleStyles,
  type CollapsibleTriggerConfig,
};
