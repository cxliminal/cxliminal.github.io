import type { CapabilityId } from '../data/portfolioData';

export interface DomainVisualTheme {
  gradientBar: string;
  gradientText: string;
  glowColor: string;
  accentText: string;
  ringActive: string;
  dotColor: string;
}

export const DOMAIN_THEMES: Record<CapabilityId, DomainVisualTheme> = {
  agent: {
    gradientBar: 'from-indigo-500 via-cyan-400 to-sky-300',
    gradientText: 'from-indigo-300 via-cyan-300 to-sky-200',
    glowColor: 'rgba(56, 189, 248, 0.24)',
    accentText: 'text-cyan-300',
    ringActive: 'ring-cyan-400/50 bg-cyan-500/15',
    dotColor: '#38BDF8',
  },
  web: {
    gradientBar: 'from-blue-500 via-indigo-400 to-violet-400',
    gradientText: 'from-blue-300 via-indigo-300 to-violet-200',
    glowColor: 'rgba(99, 102, 241, 0.25)',
    accentText: 'text-indigo-300',
    ringActive: 'ring-indigo-400/50 bg-indigo-500/15',
    dotColor: '#818CF8',
  },
  miniapp: {
    gradientBar: 'from-emerald-400 via-teal-400 to-cyan-400',
    gradientText: 'from-emerald-300 via-teal-200 to-cyan-200',
    glowColor: 'rgba(52, 211, 153, 0.24)',
    accentText: 'text-emerald-300',
    ringActive: 'ring-emerald-400/50 bg-emerald-500/15',
    dotColor: '#34D399',
  },
  app: {
    gradientBar: 'from-amber-400 via-orange-400 to-yellow-300',
    gradientText: 'from-amber-200 via-orange-300 to-yellow-100',
    glowColor: 'rgba(251, 146, 60, 0.24)',
    accentText: 'text-orange-200',
    ringActive: 'ring-orange-400/50 bg-orange-500/15',
    dotColor: '#FB923C',
  },
  game: {
    gradientBar: 'from-fuchsia-500 via-rose-400 to-amber-300',
    gradientText: 'from-fuchsia-300 via-rose-300 to-amber-200',
    glowColor: 'rgba(232, 121, 249, 0.24)',
    accentText: 'text-fuchsia-300',
    ringActive: 'ring-fuchsia-400/50 bg-fuchsia-500/15',
    dotColor: '#E879F9',
  },
  aigc: {
    gradientBar: 'from-violet-400 via-pink-400 to-orange-300',
    gradientText: 'from-violet-300 via-pink-300 to-orange-200',
    glowColor: 'rgba(244, 114, 182, 0.24)',
    accentText: 'text-pink-300',
    ringActive: 'ring-pink-400/50 bg-pink-500/15',
    dotColor: '#F472B6',
  },
};

export function getDomainTheme(category: CapabilityId): DomainVisualTheme {
  return DOMAIN_THEMES[category];
}
