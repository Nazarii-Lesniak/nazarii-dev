import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { buildThemeInitScript } from '@/features/theme-switcher';
import { PROFILE } from '@/shared/config';
import { routing } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { AmbientGlow } from '@/shared/ui';
import { SiteFooter } from '@/widgets/site-footer';
import { SiteHeader } from '@/widgets/site-header';
import '../globals.css';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f1f3f6' },
    { media: '(prefers-color-scheme: dark)', color: '#05070d' },
  ],
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'meta' });
  const title = t('siteTitle');
  const description = t('siteDescription');
  const ogLocale = locale === 'uk' ? 'uk_UA' : 'en_US';
  const alternateLocale = locale === 'uk' ? ['en_US'] : ['uk_UA'];

  return {
    metadataBase: new URL(PROFILE.siteUrl),
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: PROFILE.name,
      locale: ogLocale,
      alternateLocale,
      title,
      description,
      url: `/${locale}`,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    verification: {
      google: 'efypKrH_Q080AjvM_7_a3yfgSaBvd9-q3JDN9mLoxco',
    },
    icons: {
      icon: [
        {
          url: '/icons/favicon-light.svg',
          type: 'image/svg+xml',
          media: '(prefers-color-scheme: light)',
        },
        {
          url: '/icons/favicon-dark.svg',
          type: 'image/svg+xml',
          media: '(prefers-color-scheme: dark)',
        },
        {
          url: '/icons/favicon-light-32x32.png',
          sizes: '32x32',
          type: 'image/png',
          media: '(prefers-color-scheme: light)',
        },
        {
          url: '/icons/favicon-dark-32x32.png',
          sizes: '32x32',
          type: 'image/png',
          media: '(prefers-color-scheme: dark)',
        },
        {
          url: '/icons/favicon-light-16x16.png',
          sizes: '16x16',
          type: 'image/png',
          media: '(prefers-color-scheme: light)',
        },
        {
          url: '/icons/favicon-dark-16x16.png',
          sizes: '16x16',
          type: 'image/png',
          media: '(prefers-color-scheme: dark)',
        },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const currentYear = new Date().getFullYear();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(inter.variable, jetbrainsMono.variable)}
    >
      <head>
        <meta name="color-scheme" content="light dark" suppressHydrationWarning />
      </head>
      <body className="relative flex min-h-dvh flex-col font-sans antialiased">
        <Script id="theme-init" strategy="beforeInteractive">
          {buildThemeInitScript()}
        </Script>
        <AmbientGlow />
        <NextIntlClientProvider messages={messages}>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter year={currentYear} />
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
