interface RegionalPageProps {
  params: Promise<{
    country: string;
    language: string;
  }>;
}

export default async function RegionalPage({ params }: RegionalPageProps) {
  const { country, language } = await params;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">Cartiva Admin</h1>

      <p>Country: {country}</p>

      <p>Language: {language}</p>
    </main>
  );
}
