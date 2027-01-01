import NotFoundPage from '@/components/feedback/not-found-page';
import RootDocument from '@/components/layout/root-document';

export { metadata } from '@/components/feedback/not-found-page';

export default function GlobalNotFound() {
  return (
    <RootDocument language="en" direction="ltr">
      <NotFoundPage />
    </RootDocument>
  );
}
