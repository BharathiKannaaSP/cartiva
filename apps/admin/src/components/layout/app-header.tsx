import type { ReactNode } from 'react';

import { Logo } from '@cartiva/ui/components/logo';
import { cn } from '@cartiva/ui/lib/utils';

interface AppHeaderProps {
  /** Use `h1` only when the page has no other main heading. */
  titleAs?: 'h1' | 'span';
  className?: string;
  children?: ReactNode;
}

export function AppHeader({ titleAs = 'span', className, children }: AppHeaderProps) {
  return (
    <header className={cn('flex shrink-0 items-center justify-between', className)}>
      <Logo as={titleAs} label="Admin" />

      {children}
    </header>
  );
}
