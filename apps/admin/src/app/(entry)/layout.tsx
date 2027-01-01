import RootDocument from '@/components/layout/root-document';
import type { ReactNode } from 'react';

export { metadata } from '@/config/metadata';

interface EntryLayoutProps {
  children: ReactNode;
}

export default function EntryLayout({ children }: EntryLayoutProps) {
  return (
    <RootDocument language="en" direction="ltr">
      {children}
    </RootDocument>
  );
}
