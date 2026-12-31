import { ThemeSwitcher } from '@/components/theme-switcher';
import { siteConfig } from '@/config/site';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-8 px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{siteConfig.name}</h1>

        <ThemeSwitcher />
      </header>

      <section className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
        <h2 className="text-xl font-semibold">Design system</h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Preview the application appearance and shared design tokens.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg bg-primary p-4 text-primary-foreground">Primary</div>

          <div className="rounded-lg bg-secondary p-4 text-secondary-foreground">Secondary</div>

          <div className="rounded-lg bg-muted p-4 text-muted-foreground">Muted</div>

          <div className="rounded-lg bg-accent p-4 text-accent-foreground">Accent</div>
        </div>

        <div className="mt-6 border-t pt-6">
          <p className="text-sm text-muted-foreground">Order reference</p>

          <p className="mt-1 font-mono text-sm">ORD-2027-000001</p>
        </div>
      </section>
    </main>
  );
}
