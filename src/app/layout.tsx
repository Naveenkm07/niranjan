import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Parking Space Finder - Find & Reserve Parking Spots',
  description: 'Search, compare, and reserve parking spaces in real-time. Smart AI predictions help you find the perfect spot.',
  keywords: ['parking', 'parking finder', 'parking reservation', 'parking app', 'smart parking'],
  authors: [{ name: 'Parking Space Finder Team' }],
  openGraph: {
    title: 'Parking Space Finder',
    description: 'Find & Reserve Parking Spots Instantly',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-gray-50 text-gray-900" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}