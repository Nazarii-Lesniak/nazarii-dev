import { ArrowUpRight, Code2, Download, FileText, Globe, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CopyEmailButton } from '@/features/copy-email';
import { PROFILE } from '@/shared/config';

function formatChannelHandle(url: string): string {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, '');
  const cleanPath = pathname.replace(/\/+$/, '');
  return host === 'linkedin.com' ? cleanPath.replace(/^\/+/, '') : `${host}${cleanPath}`;
}

const SOCIAL_CHANNELS = [
  {
    key: 'telegramLabel',
    href: PROFILE.telegramUrl,
    detail: formatChannelHandle(PROFILE.telegramUrl),
    Icon: Send,
  },
  {
    key: 'linkedinLabel',
    href: PROFILE.linkedinUrl,
    detail: formatChannelHandle(PROFILE.linkedinUrl),
    Icon: Globe,
  },
  {
    key: 'githubLabel',
    href: PROFILE.githubUrl,
    detail: `@${PROFILE.githubHandle}`,
    Icon: Code2,
  },
] as const;

export function ContactSection() {
  const t = useTranslations('contact');

  return (
    <section
      id="contact"
      tabIndex={-1}
      aria-labelledby="contact-heading"
      className="scroll-mt-20 outline-none"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h2
          id="contact-heading"
          className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
        >
          {t('sectionTitle')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {t('sectionSubtitle')}
        </p>

        <div className="mx-auto mt-8 flex max-w-4xl flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SOCIAL_CHANNELS.map(({ key, href, detail, Icon }) => (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-3 rounded-none border border-hairline bg-surface p-4 transition-colors hover:border-accent hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="flex items-center justify-between text-muted group-hover:text-accent">
                  <Icon className="size-4" aria-hidden="true" />
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-xs font-medium tracking-wider text-ink uppercase">
                    {t(key)}
                  </span>
                  <span className="font-mono text-xs text-muted">{detail}</span>
                </div>
              </a>
            ))}
          </div>

          <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="group relative flex h-full flex-col gap-3 rounded-none border border-hairline bg-surface p-4 transition-colors hover:border-accent hover:bg-surface-hover">
              <div className="flex h-4 items-center justify-between text-muted group-hover:text-accent">
                <FileText className="size-4" aria-hidden="true" />
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </div>

              <div className="flex items-end justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <a
                    href={PROFILE.cvPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('cvPreviewAria')}
                    className="font-mono text-xs font-medium tracking-wider text-ink uppercase after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {t('cvLabel')}
                  </a>
                  <span className="font-mono text-xs text-muted">PDF</span>
                </div>

                <a
                  href={PROFILE.cvPath}
                  download={PROFILE.cvFileName}
                  aria-label={t('cvDownloadAria')}
                  title={t('cvDownloadAria')}
                  className="relative z-10 -mr-1.5 -mb-1.5 inline-flex size-7 items-center justify-center border border-transparent text-muted transition-colors hover:border-hairline-strong hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <CopyEmailButton />
          </div>
        </div>
      </div>
    </section>
  );
}
