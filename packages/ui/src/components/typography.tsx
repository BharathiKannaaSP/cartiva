import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';

import { cn } from '@cartiva/ui/lib/utils';

const typographyElements = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  body: 'p',
  'body-sm': 'p',
  lead: 'p',
  large: 'div',
  small: 'small',
  muted: 'p',
  caption: 'span',
  code: 'code',
  blockquote: 'blockquote',
  overline: 'span',
} as const;

type TypographyVariant = keyof typeof typographyElements;

type TypographyElement = (typeof typographyElements)[TypographyVariant] | 'strong' | 'em';

const DEFAULT_VARIANT = 'body' satisfies TypographyVariant;

const typographyVariants = cva('', {
  variants: {
    variant: {
      h1: 'scroll-m-20 text-4xl font-extrabold tracking-tight text-balance',
      h2: 'scroll-m-20 text-3xl font-semibold tracking-tight text-balance',
      h3: 'scroll-m-20 text-2xl font-semibold tracking-tight text-balance',
      h4: 'scroll-m-20 text-xl font-semibold tracking-tight',
      h5: 'scroll-m-20 text-lg font-semibold',
      h6: 'scroll-m-20 text-base font-semibold',
      body: 'text-base leading-7',
      'body-sm': 'text-sm leading-6',
      lead: 'text-xl text-muted-foreground',
      large: 'text-lg font-semibold',
      small: 'text-sm leading-none font-medium',
      muted: 'text-sm leading-6 text-muted-foreground',
      caption: 'text-xs leading-5',
      code: 'rounded bg-muted px-1.5 py-0.5 font-mono text-sm font-semibold',
      blockquote: 'border-l-2 pl-6 italic',
      overline: 'text-xs font-semibold tracking-widest uppercase',
    } satisfies Record<TypographyVariant, string>,

    tone: {
      default: 'text-foreground',
      muted: 'text-muted-foreground',
      primary: 'text-primary',
      destructive: 'text-destructive',
      inherit: 'text-inherit',
    },

    weight: {
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
      extrabold: 'font-extrabold',
    },

    align: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right',
      start: 'text-start',
      end: 'text-end',
      justify: 'text-justify',
    },

    truncate: {
      true: 'truncate',
    },
  },

  defaultVariants: {
    variant: DEFAULT_VARIANT,
  },
});

interface TypographyOwnProps extends Omit<VariantProps<typeof typographyVariants>, 'variant'> {
  children: ReactNode;
  className?: string;
}

type TypographyNativeProps<T extends TypographyElement> = Omit<
  ComponentPropsWithRef<T>,
  keyof TypographyOwnProps | 'as' | 'dangerouslySetInnerHTML'
>;

type TypographyProps<
  V extends TypographyVariant = typeof DEFAULT_VARIANT,
  T extends TypographyElement = (typeof typographyElements)[V],
> = TypographyOwnProps & {
  variant?: V;
  as?: T;
} & TypographyNativeProps<NoInfer<T>>;

function Typography<
  V extends TypographyVariant = typeof DEFAULT_VARIANT,
  T extends TypographyElement = (typeof typographyElements)[V],
>({
  as,
  variant,
  tone,
  weight,
  align,
  truncate,
  className,
  children,
  ...props
}: TypographyProps<V, T>) {
  const resolvedVariant = variant ?? DEFAULT_VARIANT;
  const Component = (as ?? typographyElements[resolvedVariant]) as ElementType;

  return (
    <Component
      {...props}
      data-slot="typography"
      className={cn(
        typographyVariants({
          variant: resolvedVariant,
          tone,
          weight,
          align,
          truncate,
        }),
        className,
      )}
    >
      {children}
    </Component>
  );
}

export { Typography, typographyVariants };

export type { TypographyElement, TypographyProps, TypographyVariant };
