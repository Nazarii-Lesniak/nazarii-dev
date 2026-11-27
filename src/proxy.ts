import createMiddleware from 'next-intl/middleware';
import { routing } from '@/shared/i18n';

/** Next.js 16 proxy middleware handling locale detection and prefix routing. */
export default createMiddleware(routing);

export const config = {
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
