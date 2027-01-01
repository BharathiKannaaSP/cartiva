'use client';

import * as React from 'react';

import { Select as SelectPrimitive } from '@base-ui/react/select';

import { ChevronDownIcon, ChevronUpIcon, CheckIcon } from 'lucide-react';

import { cn } from 'cn';

const Select = SelectPrimitive.Root;

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group data-slot="select-group" className={cn('py-1', className)} {...props} />
  );
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn('min-w-0 flex-1 truncate text-start', className)}
      {...props}
    />
  );
}

function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: 'sm' | 'default';
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        // Layout
        'flex w-full min-w-0 items-center justify-between gap-3',

        // Dimensions
        size === 'sm' ? 'h-9 px-3' : 'h-14 px-4',

        // Appearance
        'rounded-none border border-foreground/60 bg-background',
        'text-start text-sm whitespace-nowrap',

        // Interaction
        'cursor-pointer outline-none select-none transition-colors',
        'hover:border-foreground',
        'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',

        // Disabled
        'disabled:cursor-not-allowed disabled:opacity-50',

        // Validation
        'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',

        // Placeholder
        'data-placeholder:text-muted-foreground',

        // Icons
        '[&_svg]:pointer-events-none',
        '[&_svg]:shrink-0',
        "[&_svg:not([class*='size-'])]:size-4",

        className,
      )}
      {...props}
    >
      {children}

      <SelectPrimitive.Icon
        render={
          <ChevronDownIcon
            aria-hidden="true"
            className="pointer-events-none size-4 text-muted-foreground"
          />
        }
      />
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,

  side = 'bottom',
  sideOffset = 0,

  align = 'start',
  alignOffset = 0,

  alignItemWithTrigger = false,

  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'side' | 'sideOffset' | 'alignItemWithTrigger'
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cn(
            // Position and dimensions
            'relative isolate',
            'w-(--anchor-width) min-w-0',
            'max-h-[min(280px,var(--available-height))]',

            // Overflow
            'overflow-x-hidden overflow-y-auto overscroll-contain',

            // Appearance
            'rounded-none border border-foreground/60',
            'bg-popover text-popover-foreground',
            'p-0 shadow-sm outline-none',

            // Animation
            'origin-(--transform-origin) duration-150',
            'data-open:animate-in data-open:fade-in-0',
            'data-closed:animate-out data-closed:fade-out-0',
            'motion-reduce:animate-none',

            className,
          )}
          {...props}
        >
          <SelectScrollUpButton />

          <SelectPrimitive.List>{children}</SelectPrimitive.List>

          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn('px-4 py-2 text-xs font-medium text-muted-foreground', className)}
      {...props}
    />
  );
}

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        // Layout
        'relative flex min-h-11 w-full min-w-0 items-center gap-3',

        // Spacing
        'py-3 ps-4 pe-10',

        // Appearance
        'rounded-none text-start text-sm',
        'cursor-pointer outline-none select-none',

        // Interaction
        'transition-colors',
        'data-highlighted:bg-accent',
        'data-highlighted:text-accent-foreground',
        'data-selected:font-medium',

        // Disabled
        'data-disabled:pointer-events-none',
        'data-disabled:opacity-50',

        // Icons
        '[&_svg]:pointer-events-none',
        '[&_svg]:shrink-0',
        "[&_svg:not([class*='size-'])]:size-4",

        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="min-w-0 flex-1 truncate">
        {children}
      </SelectPrimitive.ItemText>

      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute inset-e-4 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon aria-hidden="true" className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn('pointer-events-none my-1 h-px bg-border', className)}
      {...props}
    />
  );
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        'sticky top-0 z-10 flex w-full items-center justify-center bg-popover py-1',
        className,
      )}
      {...props}
    >
      <ChevronUpIcon aria-hidden="true" className="size-4" />
    </SelectPrimitive.ScrollUpArrow>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        'sticky bottom-0 z-10 flex w-full items-center justify-center bg-popover py-1',
        className,
      )}
      {...props}
    >
      <ChevronDownIcon aria-hidden="true" className="size-4" />
    </SelectPrimitive.ScrollDownArrow>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
