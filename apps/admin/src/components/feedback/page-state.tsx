import type { ReactNode } from 'react';
import { Typography } from '@cartiva/ui/components/typography';

interface PageStateProps {
  title: string;
  description: string;
  label?: string;
  icon?: ReactNode;
  children?: ReactNode;
}

export const PageState = ({ title, description, label, icon, children }: PageStateProps) => {
  return (
    <main className="grid min-h-dvh place-items-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        {icon && (
          <div
            aria-hidden="true"
            className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground"
          >
            {icon}
          </div>
        )}

        <div className="flex flex-col gap-3">
          {label && (
            <Typography variant="overline" tone="muted">
              {label}
            </Typography>
          )}

          <Typography as="h1" variant="h2">
            {title}
          </Typography>

          <Typography variant="muted" className="text-pretty">
            {description}
          </Typography>
        </div>

        {children && (
          <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>
        )}
      </div>
    </main>
  );
};
