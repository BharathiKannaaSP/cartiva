import { Typography } from '@cartiva/ui/components/typography';
import { cn } from '@cartiva/ui/lib/utils';

import { siteConfig } from '@/config/site';

interface AppFooterProps {
  className?: string;
}

export function AppFooter({ className }: AppFooterProps) {
  return (
    <footer className={cn('shrink-0', className)}>
      <Typography variant="caption" tone="muted">
        © {new Date().getFullYear()} {siteConfig.name}
      </Typography>
    </footer>
  );
}
