import type * as React from 'react';

interface DataAttributes {
  [key: `data-${string}`]: boolean | number | string | undefined;
}

type PopupAlign = 'center' | 'end' | 'start';
type PopupSide =
  'bottom' | 'inline-end' | 'inline-start' | 'left' | 'right' | 'top';

type PortalContainer = HTMLElement | null | React.RefObject<HTMLElement | null>;

export type { DataAttributes, PopupAlign, PopupSide, PortalContainer };
