import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Wortschatz — German vocabulary, one card at a time',
  description:
    'A spaced-repetition trainer for German vocabulary. Built in the open, one hour a day.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-screen font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
