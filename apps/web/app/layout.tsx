import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SIM Gateway Cloud - Enterprise SMS Gateway Platform',
  description: 'Turn Android phones into powerful SMS gateways. Send bulk SMS, manage campaigns, track delivery in real-time.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}