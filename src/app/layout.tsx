import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NeoGyaan',
  description: 'Personalized learning — Brand, Product, AI, RBI/IRDA',
  manifest: '/manifest.json',
  applicationName: 'NeoGyaan',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'NeoGyaan',
  },
  icons: {
    icon: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#0A0A0F',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg text-ink antialiased">
        {/* Service-worker registration. Inline + defer-tolerant to avoid hydration cost. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function () {
                  navigator.serviceWorker.register('/sw.js').catch(function () { /* ignore */ });
                });
              }
            `,
          }}
        />
        {children}
      </body>
    </html>
  );
}
