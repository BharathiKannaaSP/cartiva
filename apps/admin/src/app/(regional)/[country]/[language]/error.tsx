'use client';

import Link from 'next/link';
import { CircleAlert, House, RotateCcw } from 'lucide-react';

import { Button, buttonVariants } from '@cartiva/ui/components/button';

import { PageState } from '@/components/feedback/page-state';

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <PageState
      icon={<CircleAlert className="size-7" />}
      label="Unexpected error"
      title="Something went wrong"
      description="We couldn't load this page. Please try again or return to the home page."
    >
      <Button type="button" onClick={retry}>
        <RotateCcw aria-hidden="true" />
        Try again
      </Button>

      <Link href="/" className={buttonVariants({ variant: 'outline' })}>
        <House aria-hidden="true" />
        Return home
      </Link>
    </PageState>
  );
}
