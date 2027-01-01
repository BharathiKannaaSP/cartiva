import type { ReactNode } from 'react';
import { Typography } from '@cartiva/ui/components/typography';

import { AppFooter } from '@/components/layout/app-footer';
import { AppHeader } from '@/components/layout/app-header';

interface PageStateProps {
  title: string;
  description: string;
  label?: string;
  icon?: ReactNode;
  children?: ReactNode;
}

export function PageState({ title, description, label, icon, children }: PageStateProps) {
  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-background">
      {/* Header */}
      <AppHeader className="px-6 py-6 sm:px-12 lg:px-16" />

      {/* Main content */}
      <section className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 items-center gap-8 overflow-y-auto px-6 py-6 sm:px-12 lg:grid-cols-2 lg:gap-16 lg:px-16">
        {/* Left section */}
        <div className="flex flex-col items-start gap-8">
          <div className="flex flex-col gap-5">
            {label && (
              <Typography
                variant="overline"
                tone="muted"
                className="font-medium uppercase tracking-widest"
              >
                {label}
              </Typography>
            )}

            <Typography
              as="h1"
              variant="h1"
              className="text-balance text-4xl leading-none font-bold tracking-tight sm:text-5xl lg:text-7xl"
            >
              {title}
            </Typography>

            <Typography
              variant="body"
              tone="muted"
              className="max-w-md text-pretty text-base leading-relaxed lg:text-lg"
            >
              {description}
            </Typography>
          </div>

          {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
        </div>

        {/* Right section */}
        {icon && (
          <div
            aria-hidden="true"
            className="relative hidden aspect-square w-full max-w-[min(28rem,45dvh)] items-center justify-center justify-self-center lg:flex"
          >
            <div className="absolute inset-4 rounded-full bg-muted/50" />

            <div className="absolute inset-12 rounded-full border border-border/60" />

            <div className="relative flex items-center justify-center text-foreground [&_svg]:size-[clamp(5rem,20dvh,12rem)] [&_svg]:stroke-[0.8]">
              {icon}
            </div>
          </div>
        )}
      </section>

      {/* Footer */}
      <AppFooter className="px-6 py-6 sm:px-12 lg:px-16" />
    </main>
  );
}
