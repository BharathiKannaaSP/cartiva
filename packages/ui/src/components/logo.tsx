import { Typography } from '@cartiva/ui/components/typography';
import { cn } from '@cartiva/ui/lib/utils';

interface LogoProps {
  /** Use `h1` only when the logo is the main heading of the page. */
  as?: 'h1' | 'span';
  /** Application name shown as a badge beside the logo, such as "Admin". */
  label?: string;
  className?: string;
}

function Logo({ as = 'span', label = 'Admin', className }: LogoProps) {
  return (
    <div data-slot="logo" className={cn('flex items-center gap-3', className)}>
      <Typography as={as} variant="h3" className="uppercase tracking-widest">
        Cartiva.
      </Typography>

      {label && (
        <Typography variant="caption" className="rounded-full bg-muted px-2 py-1 font-medium">
          {label}
        </Typography>
      )}
    </div>
  );
}

export { Logo };

export type { LogoProps };
