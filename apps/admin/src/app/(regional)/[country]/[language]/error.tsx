'use client';

import { CircleAlert, RotateCcw } from 'lucide-react';

import { Button } from '@cartiva/ui/components/button';

import { PageState } from '@/components/feedback/page-state';
import { HomeLink } from '@/components/home-link';

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <PageState
      icon={<CircleAlert />}
      label="Unexpected error"
      title="Something went wrong"
      description="We couldn't load this page. Please try again or return to the home page."
    >
      <Button type="button" onClick={retry}>
        <RotateCcw aria-hidden="true" />
        Try again
      </Button>

      <HomeLink />
    </PageState>
  );
}
