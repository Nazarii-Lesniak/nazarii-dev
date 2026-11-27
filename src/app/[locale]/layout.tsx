import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { buildThemeInitScript } from '@/features/theme-switcher';
import { PROFILE } from '@/shared/config';
import { routing } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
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

/** Generates static route parameters for all supported locales. */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Produces localized metadata for the portfolio layout. */
export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(PROFILE.siteUrl),
    title: t('siteTitle'),
    description: t('siteDescription'),
  };
}

/** Root localized shell with fonts, zero-FOUC theme initialization, and semantic landmarks. */
export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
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
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: Static zero-FOUC theme init script without user input */}
        <script dangerouslySetInnerHTML={{ __html: buildThemeInitScript() }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <NextIntlClientProvider messages={messages}>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter year={currentYear} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
