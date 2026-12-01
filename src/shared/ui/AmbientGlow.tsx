export function AmbientGlow() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        style={{
          backgroundImage:
            'radial-gradient(ellipse 58% 48% at 50% 50%, var(--palette-hero-glow), transparent 72%)',
        }}
        className="animate-ambient-a absolute -top-[18%] -right-[10%] h-[78vh] w-[72vw] opacity-95 will-change-transform"
      />
      <div
        style={{
          backgroundImage:
            'radial-gradient(ellipse 52% 44% at 50% 50%, var(--palette-ambient-secondary), transparent 72%)',
        }}
        className="animate-ambient-b absolute -bottom-[20%] -left-[12%] h-[70vh] w-[68vw] opacity-85 will-change-transform"
      />
    </div>
  );
}
