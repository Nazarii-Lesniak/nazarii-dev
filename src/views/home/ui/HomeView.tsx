import type { Project } from '@/entities/project';
import type { AppLocale } from '@/shared/i18n';
import { ContactSection } from '@/widgets/contact-section';
import { HeroSection } from '@/widgets/hero';
import { ProjectsShowcase } from '@/widgets/projects-showcase';
import { TechStackSection } from '@/widgets/tech-stack';

export interface HomeViewProps {
  locale: AppLocale;
  projects: readonly Project[];
}

export function HomeView({ locale, projects }: HomeViewProps) {
  return (
    <>
      <HeroSection />
      <ProjectsShowcase projects={projects} locale={locale} />
      <TechStackSection />
      <ContactSection />
    </>
  );
}
