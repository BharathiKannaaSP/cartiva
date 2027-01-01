import { LoaderCircle } from 'lucide-react';

export default function LoadingPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <div role="status" className="flex flex-col items-center gap-3">
        <LoaderCircle
          aria-hidden="true"
          className="size-8 animate-spin text-primary motion-reduce:animate-none"
        />
      </div>
    </main>
  );
}
