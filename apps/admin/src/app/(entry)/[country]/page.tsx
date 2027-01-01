interface CountryPageProps {
  params: Promise<{
    country: string;
  }>;
}

export default async function CountryPage({ params }: CountryPageProps) {
  const { country } = await params;

  return (
    <main className="flex min-h-dvh items-center justify-center">
      <h1>Country: {country}</h1>
    </main>
  );
}
