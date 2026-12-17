import type { Metadata } from 'next';
import { Cinzel, Inter, Noto_Sans_SC } from 'next/font/google';
import './globals.css';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cinzel',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-sc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Arcana Orbit',
  description:
    'Privacy-first interactive divination web app featuring 3D Tarot, Lenormand, Elder Futhark Runes, and Meihua Yishu I Ching with AI readings.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${cinzel.variable} ${inter.variable} ${notoSansSC.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans transition-colors duration-300 selection:bg-[#d4af37]/30 selection:text-[#8a5d10] dark:selection:text-[#f3d98b]">
        {children}
      </body>
    </html>
  );
}
