import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { DemoProvider } from '@/lib/store';

const plex = localFont({ src: './fonts/ibm-plex-sans-latin.woff2', weight: '400 700', variable: '--font-plex', display: 'swap' });
const jetbrains = localFont({ src: './fonts/jetbrains-mono-latin.woff2', weight: '400 600', variable: '--font-jetbrains', display: 'swap', adjustFontFallback: false });
const inter = localFont({ src: './fonts/inter-latin.woff2', weight: '100 900', variable: '--font-inter', display: 'swap' });
const sora = localFont({ src: './fonts/sora-latin.woff2', weight: '100 800', variable: '--font-sora', display: 'swap' });
const jakarta = localFont({ src: './fonts/plus-jakarta-sans-latin.woff2', weight: '200 800', variable: '--font-jakarta', display: 'swap' });

export const metadata: Metadata = {
  title: 'GCCI ERP — Gujranwala Chamber of Commerce & Industry',
  description: 'Interactive demo of the GCCI integrated ERP: membership, services, elections, correspondence, accounting and management reporting.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable} ${jetbrains.variable} ${plex.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased text-[14px]" suppressHydrationWarning>
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
