import { ArrowUpRight, Code2, FileText, Globe, Mail, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CopyEmailButton } from '@/features/copy-email';
import { PROFILE } from '@/shared/config';
import { buttonVariants, Surface } from '@/shared/ui';

function formatChannelHandle(url: string): string {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, '');
  const cleanPath = pathname.replace(/\/+$/, '');
  return host === 'linkedin.com' ? cleanPath.replace(/^\/+/, '') : `${host}${cleanPath}`;
}

const CONTACT_CHANNELS = [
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
  { key: 'cvLabel', href: PROFILE.cvPath, detail: 'PDF', Icon: FileText },
] as const;

/** Direct contact section with copyable email, mailto action, and external channel tiles. */
export function ContactSection() {
  const t = useTranslations('contact');

  return (
    <section id="contact" aria-labelledby="contact-heading">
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

        <div className="mt-8 flex flex-col gap-4">
          <Surface padding="md" className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs tracking-wider text-muted uppercase">
                {t('emailLabel')}
              </span>
              <span className="font-mono text-sm font-medium break-all text-ink sm:text-base">
                {PROFILE.email}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <CopyEmailButton />
              <a
                href={`mailto:${PROFILE.email}`}
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                <Mail className="size-3.5" aria-hidden="true" />
                <span>{t('sendEmail')}</span>
              </a>
            </div>
          </Surface>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CONTACT_CHANNELS.map(({ key, href, detail, Icon }) => (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-3 rounded-none border border-hairline bg-surface p-4 transition-colors hover:border-accent hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
        </div>
      </div>
    </section>
  );
}
