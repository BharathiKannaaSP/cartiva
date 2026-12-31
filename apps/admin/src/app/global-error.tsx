'use client';

interface GlobalErrorProps {
  error: unknown;
  retry: () => void;
}

export default function GlobalError({ retry }: GlobalErrorProps) {
  return (
    <html lang="en-IN">
      <head>
        <title>Application error | Cartiva Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </head>

      <body
        style={{
          margin: 0,
          fontFamily: 'system-ui, sans-serif',
          colorScheme: 'light dark',
          backgroundColor: 'Canvas',
          color: 'CanvasText',
        }}
      >
        <main
          style={{
            minHeight: '100dvh',
            display: 'grid',
            placeItems: 'center',
            padding: '24px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ maxWidth: '420px', textAlign: 'center' }}>
            <h1>Cartiva Admin is unavailable</h1>

            <p role="alert" style={{ lineHeight: 1.6 }}>
              An unexpected error occurred while loading the application. Please try again.
            </p>

            <button
              type="button"
              onClick={retry}
              style={{
                padding: '12px 20px',
                borderRadius: '8px',
                border: '1px solid currentColor',
                backgroundColor: 'Canvas',
                color: 'CanvasText',
                font: 'inherit',
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
