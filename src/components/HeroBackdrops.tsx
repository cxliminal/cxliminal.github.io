import type { CapabilityId } from '../data/portfolioData';

interface AuroraPalette {
  primary: string;
  secondary: string;
  tertiary: string;
  pointerHalo: string;
  horizonLine: string;
}

const DOMAIN_AURORA_PALETTES: Record<CapabilityId, AuroraPalette> = {
  agent: {
    primary:
      'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(99, 102, 241, 0.34) 0%, rgba(56, 189, 248, 0.16) 44%, transparent 74%)',
    secondary:
      'radial-gradient(ellipse 64% 58% at 50% 50%, rgba(14, 165, 233, 0.24) 0%, rgba(129, 140, 248, 0.1) 46%, transparent 74%)',
    tertiary:
      'radial-gradient(ellipse 72% 54% at 50% 50%, rgba(168, 85, 247, 0.18) 0%, transparent 72%)',
    pointerHalo: 'rgba(56, 189, 248, 0.13)',
    horizonLine: 'via-cyan-300/35',
  },
  web: {
    primary:
      'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(59, 130, 246, 0.34) 0%, rgba(99, 102, 241, 0.16) 45%, transparent 74%)',
    secondary:
      'radial-gradient(ellipse 64% 58% at 50% 50%, rgba(139, 92, 246, 0.26) 0%, rgba(56, 189, 248, 0.1) 46%, transparent 74%)',
    tertiary:
      'radial-gradient(ellipse 72% 54% at 50% 50%, rgba(37, 99, 235, 0.2) 0%, transparent 72%)',
    pointerHalo: 'rgba(129, 140, 248, 0.14)',
    horizonLine: 'via-indigo-300/35',
  },
  miniapp: {
    primary:
      'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(16, 185, 129, 0.3) 0%, rgba(20, 184, 166, 0.14) 45%, transparent 74%)',
    secondary:
      'radial-gradient(ellipse 64% 58% at 50% 50%, rgba(6, 182, 212, 0.25) 0%, rgba(59, 130, 246, 0.09) 46%, transparent 74%)',
    tertiary:
      'radial-gradient(ellipse 72% 54% at 50% 50%, rgba(52, 211, 153, 0.16) 0%, transparent 72%)',
    pointerHalo: 'rgba(52, 211, 153, 0.13)',
    horizonLine: 'via-emerald-300/35',
  },
  app: {
    primary:
      'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(249, 115, 22, 0.3) 0%, rgba(245, 158, 11, 0.14) 45%, transparent 74%)',
    secondary:
      'radial-gradient(ellipse 64% 58% at 50% 50%, rgba(234, 88, 12, 0.22) 0%, rgba(129, 140, 248, 0.1) 46%, transparent 74%)',
    tertiary:
      'radial-gradient(ellipse 72% 54% at 50% 50%, rgba(251, 191, 36, 0.16) 0%, transparent 72%)',
    pointerHalo: 'rgba(251, 146, 60, 0.15)',
    horizonLine: 'via-orange-300/35',
  },
  game: {
    primary:
      'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(192, 38, 211, 0.28) 0%, rgba(244, 114, 182, 0.14) 45%, transparent 74%)',
    secondary:
      'radial-gradient(ellipse 64% 58% at 50% 50%, rgba(245, 158, 11, 0.2) 0%, rgba(236, 72, 153, 0.1) 46%, transparent 74%)',
    tertiary:
      'radial-gradient(ellipse 72% 54% at 50% 50%, rgba(99, 102, 241, 0.22) 0%, transparent 72%)',
    pointerHalo: 'rgba(232, 121, 249, 0.13)',
    horizonLine: 'via-fuchsia-300/35',
  },
  aigc: {
    primary:
      'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(139, 92, 246, 0.32) 0%, rgba(244, 114, 182, 0.16) 45%, transparent 74%)',
    secondary:
      'radial-gradient(ellipse 64% 58% at 50% 50%, rgba(251, 146, 60, 0.2) 0%, rgba(192, 132, 252, 0.1) 46%, transparent 74%)',
    tertiary:
      'radial-gradient(ellipse 72% 54% at 50% 50%, rgba(56, 189, 248, 0.16) 0%, transparent 72%)',
    pointerHalo: 'rgba(244, 114, 182, 0.13)',
    horizonLine: 'via-pink-300/35',
  },
};

interface HeroAuroraBackdropProps {
  domain: CapabilityId;
  pointerPos: { x: number; y: number; active: boolean };
}

/**
 * Restrained, domain-reactive breathing aurora lighting stage.
 * Smoothly crossfades ambient light temperature to match the selected FDE capability,
 * layered with an ultra-soft damped reflection halo and subtle micro-grain for studio depth.
 */
export function HeroAuroraBackdrop({ domain, pointerPos }: HeroAuroraBackdropProps) {
  const palette = DOMAIN_AURORA_PALETTES[domain];

  return (
    <div
      aria-hidden="true"
      data-testid="hero-backdrop"
      data-domain={domain}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#060814]"
    >
      {/* Base midnight studio depth vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(13, 19, 44, 0.72) 0%, rgba(7, 10, 24, 0.92) 56%, #060814 100%)',
        }}
      />

      {/* Top optical prism hairline accent */}
      <div
        className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${palette.horizonLine} to-transparent transition-colors duration-700`}
      />

      {/* Layer 1: Left-top slow breathing elliptical aurora ribbon */}
      <div className="animate-aurora-a absolute -top-52 -left-24 h-[680px] w-[960px] -rotate-12">
        <div
          className="h-full w-full rounded-full transition-[background] duration-700 ease-out"
          style={{ background: palette.primary }}
        />
      </div>

      {/* Layer 2: Right-center counter-drifting harmonic aurora lobe */}
      <div className="animate-aurora-b absolute top-[4%] -right-28 h-[640px] w-[860px] rotate-12">
        <div
          className="h-full w-full rounded-full transition-[background] duration-700 ease-out"
          style={{ background: palette.secondary }}
        />
      </div>

      {/* Layer 3: Deep lower-center luminous under-glow for glass card refraction */}
      <div className="absolute -bottom-32 left-[22%] h-[460px] w-[820px]">
        <div
          className="h-full w-full rounded-full transition-[background] duration-700 ease-out"
          style={{ background: palette.tertiary }}
        />
      </div>

      {/* Layer 4: Ultra-restrained pointer ambient sheen (museum-grade glass reflection, zero chaos) */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: pointerPos.active ? 1 : 0,
          background: `radial-gradient(520px circle at ${pointerPos.x}% ${pointerPos.y}%, ${palette.pointerHalo}, transparent 68%)`,
        }}
      />

      {/* Layer 5: Subtle architectural fine-grain overlay to eliminate dark gradient banding */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Seamless lower canvas merge */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060814] to-transparent" />
    </div>
  );
}
