import { useTranslations } from 'next-intl';
import type { ProjectChallenge } from '@/entities/project';

export interface ProjectChallengeListProps {
  challenges: readonly ProjectChallenge[];
}

/** Structured Problem -> Solution engineering challenge cards with 1px sharp borders. */
export function ProjectChallengeList({ challenges }: ProjectChallengeListProps) {
  const t = useTranslations('projects');

  return (
    <section aria-labelledby="challenges-heading" className="border-t border-hairline pt-10">
      <h2
        id="challenges-heading"
        className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
      >
        {t('challengesTitle')}
      </h2>

      <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {challenges.map((item) => (
          <li
            key={item.problem}
            className="flex flex-col gap-4 rounded-none border border-hairline bg-surface p-5 sm:p-6"
          >
            <div>
              <p className="font-mono text-xs font-medium tracking-wider text-muted uppercase">
                {t('problemLabel')}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">{item.problem}</p>
            </div>
            <div className="border-t border-hairline pt-4">
              <p className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                {t('solutionLabel')}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">{item.solution}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
