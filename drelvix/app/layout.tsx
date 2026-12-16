import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { TopHeader } from '@/components/TopHeader';
import dynamic from 'next/dynamic';
const Footer = dynamic(() => import('@/components/Footer').then((m) => m.Footer));
import { CacheCleaner } from '@/components/CacheCleaner';

const inter = Inter({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-sans', display: 'swap' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  title: 'Drelvix — 24/7 Frontend, Mobile & Runtime Guard',
  description:
    'Run a 30-second diagnostic across 3 mobile viewports, Chrome runtime, checkout flows, and security headers—or let our engineers guard your site 24/7.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#060B18] font-sans text-slate-100 antialiased">
        <CacheCleaner />
        <TopHeader />
        {children}
        <Footer />
      </body>
    </html>
  );
}
