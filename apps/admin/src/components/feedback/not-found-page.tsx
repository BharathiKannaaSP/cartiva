import type { Metadata } from 'next';
import { FileQuestionMark } from 'lucide-react';

import { PageState } from '@/components/feedback/page-state';
import { HomeLink } from '@/components/home-link';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFoundPage() {
  return (
    <PageState
      icon={<FileQuestionMark />}
      label="404"
      title="Page not found"
      description="The page you requested doesn't exist, has been moved or is no longer available."
    >
      <HomeLink />
    </PageState>
  );
}
