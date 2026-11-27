/** Centralized author profile, contact links, and static asset paths. */
export const PROFILE = {
  name: 'Nazarii Lesniak',
  githubHandle: 'Nazarii-Lesniak',
  githubUrl: 'https://github.com/Nazarii-Lesniak',
  linkedinUrl: 'https://www.linkedin.com/in/nazarii-lesniak/',
  telegramUrl: 'https://t.me/nazarii_lesniak',
  email: 'nazarii.lesniak.dev@example.com',
  cvPath: '/cv/nazarii-lesniak-cv.pdf',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://nazarii-lesniak.vercel.app',
} as const;
