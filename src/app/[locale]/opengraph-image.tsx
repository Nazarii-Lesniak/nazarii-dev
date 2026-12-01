import { ImageResponse } from 'next/og';
import { routing } from '@/shared/i18n';

export const alt = 'Nazarii Lesniak — Software Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const STACK_TAGS = ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL'] as const;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#05070d',
        backgroundImage:
          'radial-gradient(ellipse 65% 55% at 78% 28%, rgba(17, 42, 99, 0.85), transparent 72%)',
        padding: '48px',
        fontFamily: 'sans-serif',
        color: '#f8fafc',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          border: '1px solid #1b2338',
          backgroundColor: 'rgba(10, 14, 26, 0.72)',
          padding: '52px 56px',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            backgroundColor: '#4f7cff',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid #2d457a',
              backgroundColor: 'rgba(79, 124, 255, 0.12)',
              padding: '8px 16px',
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#4f7cff',
            }}
          >
            NL.DEV
          </div>

          <div
            style={{
              fontSize: '18px',
              letterSpacing: '0.1em',
              color: '#8b95a8',
            }}
          >
            ENGINEERING PORTFOLIO
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div
            style={{
              fontSize: '68px',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
              color: '#f8fafc',
            }}
          >
            Nazarii Lesniak
          </div>
          <div
            style={{
              fontSize: '34px',
              fontWeight: 500,
              color: '#8b95a8',
            }}
          >
            Software Engineer
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #1b2338',
            paddingTop: '28px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            {STACK_TAGS.map((tag) => (
              <div
                key={tag}
                style={{
                  border: '1px solid #1b2338',
                  backgroundColor: '#0e1526',
                  padding: '8px 16px',
                  fontSize: '18px',
                  color: '#f8fafc',
                }}
              >
                {tag}
              </div>
            ))}
          </div>

          <div
            style={{
              fontSize: '20px',
              color: '#4f7cff',
              fontWeight: 600,
            }}
          >
            nazarii-lesniak-dev.vercel.app
          </div>
        </div>
      </div>
    </div>,
    size,
  );
}
