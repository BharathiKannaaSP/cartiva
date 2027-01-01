import type { Metadata } from 'next';
import Link from 'next/link';
import { FileQuestionMark, House } from 'lucide-react';

import { buttonVariants } from '@cartiva/ui/components/button';

import { PageState } from '@/components/feedback/page-state';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFoundPage() {
  return (
    <PageState
      icon={<FileQuestionMark className="size-7" />}
      label="404"
      title="Page not found"
      description="The page you requested doesn't exist, has been moved or is no longer available."
    >
      <Link href="/" className={buttonVariants()}>
        <House aria-hidden="true" />
        Return home
      </Link>
    </PageState>
  );
}
