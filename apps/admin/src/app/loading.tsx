import { Skeleton } from '@cartiva/ui/components/skeleton';
import { Typography } from '@cartiva/ui/components/typography';

const SKELETON_COUNT = 4;

export default function LoadingPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-5xl space-y-8 px-6 py-12">
      <Typography role="status" className="sr-only">
        Loading page
      </Typography>

      <div aria-hidden="true" className="space-y-8 motion-reduce:**:animate-none">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>

        <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
          <div className="space-y-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-full max-w-sm" />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>

          <div className="space-y-3 border-t pt-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-5 w-48" />
          </div>
        </div>
      </div>
    </main>
  );
}
