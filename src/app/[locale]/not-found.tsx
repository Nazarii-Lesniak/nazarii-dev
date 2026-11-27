'use client';

import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/shared/i18n';
import { buttonVariants } from '@/shared/ui';

/** Localized 404 page styled with sharp 0px-radius geometry and 1px hairline border. */
export default function NotFoundPage() {
  const t = useTranslations('notFound');

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-6xl items-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-xl rounded-none border border-hairline bg-surface p-8 sm:p-10">
        <p className="font-mono text-xs font-medium tracking-[0.2em] text-accent uppercase">
          {t('code')}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{t('description')}</p>
        <div className="mt-8">
          <Link href="/" className={buttonVariants({ variant: 'primary', size: 'md' })}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>{t('backHome')}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
