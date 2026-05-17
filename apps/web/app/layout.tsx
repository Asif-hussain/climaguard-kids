import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClimateGuard Kids',
  description: 'Climate and health awareness platform for children',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
