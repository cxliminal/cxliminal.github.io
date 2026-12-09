import { useEffect, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, Gamepad2 } from 'lucide-react';
import {
  CAPABILITIES,
  CAPABILITY_NAMES,
  HERO_METRICS,
  PROJECTS,
  type CapabilityId,
  type ProjectItem,
} from '../data/portfolioData';
import { getDomainTheme } from '../utils/domainTheme';
import { GlassCard } from './GlassCard';
import { HeroAuroraBackdrop } from './HeroBackdrops';
import { HeroShowcaseCard } from './HeroShowcaseCard';

interface HeroSectionProps {
  onExploreProjects: () => void;
  onExploreSkills: () => void;
  onSelectProject: (project: ProjectItem, category: CapabilityId) => void;
  onFilterByCategory: (category: CapabilityId) => void;
  onGamesLinkClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const SHOWCASE_CYCLE_MS = 7500;

const METRIC_ACCENTS = [
  {
    bar: 'from-indigo-400 via-cyan-400 to-sky-300',
    glow: 'rgba(56, 189, 248, 0.2)',
  },
  {
    bar: 'from-blue-400 via-indigo-400 to-violet-400',
    glow: 'rgba(129, 140, 248, 0.2)',
  },
  {
    bar: 'from-emerald-400 via-teal-400 to-cyan-400',
    glow: 'rgba(52, 211, 153, 0.2)',
  },
  {
    bar: 'from-fuchsia-400 via-rose-400 to-amber-300',
    glow: 'rgba(244, 114, 182, 0.2)',
  },
] as const;

const MARQUEE_ITEMS = CAPABILITIES.map(({ label }) => label);

const HERO_SHOWCASES = CAPABILITIES.map((capability) => ({
  capability,
  project: PROJECTS.find(({ id }) => id === capability.featuredProjectId)!,
}));

export function HeroSection({
  onExploreProjects,
  onExploreSkills,
  onSelectProject,
  onFilterByCategory,
  onGamesLinkClick,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [showcaseIndex, setShowcaseIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [pointerPos, setPointerPos] = useState({ x: 38, y: 40, active: false });

  const { capability, project: activeProject } = HERO_SHOWCASES[showcaseIndex];
  const activeTheme = getDomainTheme(capability.id);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || isPaused || HERO_SHOWCASES.length <= 1) return;

    const timer = window.setInterval(() => {
      setShowcaseIndex((prev) => (prev + 1) % HERO_SHOWCASES.length);
    }, SHOWCASE_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, showcaseIndex]);

  const handleHeroPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    setPointerPos({ x: px, y: py, active: true });
  };

  const handleHeroPointerLeave = () => {
    if (pointerPos.active) {
      setPointerPos((prev) => ({ ...prev, active: false }));
    }
  };

  return (
    <section
      id="top"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative overflow-hidden border-b border-white/12"
    >
      {/* Domain-Reactive Breathing Aurora Stage */}
      <HeroAuroraBackdrop domain={capability.id} pointerPos={pointerPos} />

      {/* Main Split-Screen Hero */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 pt-9 pb-14 sm:px-6 lg:px-8 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Introduction and capability selector */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between lg:col-span-6 lg:py-1"
          >
            <div>
              <p className="text-sm font-medium text-cyan-200/90">
                FDE 前沿部署工程师 <span aria-hidden="true" className="text-white/35">·</span>{' '}
                AI 智能体与全端交付 <span aria-hidden="true" className="text-white/35">·</span>{' '}
                一线攻坚 / 端到端落地
              </p>

              <h1 className="mt-4 font-display text-[clamp(1.6rem,2.75vw,2.75rem)] font-bold leading-[1.22] tracking-tight text-white sm:mt-5">
                从 AI 智能体到全端与游戏，
                <br />
                一线穿透
                <span
                  className={`bg-gradient-to-r ${activeTheme.gradientText} bg-clip-text text-transparent transition-all duration-500`}
                >
                  复杂业务与创意交付。
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-200/90">
                作为前沿部署工程师（FDE），我深入业务一线，交付 {CAPABILITY_NAMES} 六类项目，覆盖需求拆解、原型验证到上线。
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onExploreProjects}
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r ${activeTheme.gradientBar} px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_12px_32px_-8px_rgba(56,189,248,0.5)] transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300`}
                >
                  <span>浏览实战案例</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onExploreSkills}
                  className="glass-panel-soft inline-flex min-h-[46px] items-center rounded-xl px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:border-white/25 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  查看六大能力
                </motion.button>

                <a
                  href="#games"
                  onClick={onGamesLinkClick}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-cyan-300/30 px-5 py-3 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                  <Gamepad2 className="size-4" aria-hidden="true" />
                  试玩小游戏
                </a>
              </div>
            </div>

            {/* Capability selector */}
            <div
              className="mt-7 sm:mt-8 lg:mt-10"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <GlassCard
                glowColor={activeTheme.glowColor}
                accentBar={activeTheme.gradientBar}
                className="p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-zinc-200">
                    六大能力
                  </span>
                  <span className={`font-semibold tabular-nums ${activeTheme.accentText}`}>
                    {String(showcaseIndex + 1).padStart(2, '0')} / {String(HERO_SHOWCASES.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Clean Segmented Frosted Capability Selector (Zero Decorative Dots) */}
                <div
                  role="tablist"
                  aria-label="切换六大能力"
                  className="mt-3.5 flex flex-wrap gap-1.5"
                >
                  {CAPABILITIES.map((item, idx) => {
                    const active = idx === showcaseIndex;
                    const itemTheme = getDomainTheme(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        data-testid={`hero-domain-tab-${item.id}`}
                        onClick={() => setShowcaseIndex(idx)}
                        className={`relative inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                          active
                            ? 'text-white'
                            : 'bg-white/[0.04] text-zinc-300 hover:bg-white/[0.09] hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-domain-active-plate"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 overflow-hidden rounded-lg border border-white/30 bg-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                            aria-hidden="true"
                          >
                            <span
                              className={`block h-full w-full bg-gradient-to-r ${itemTheme.gradientBar} opacity-[0.22]`}
                            />
                          </motion.span>
                        )}
                        <span className="relative z-10">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Domain Impact Readout Separated by Hairline Rule */}
                <div className="mt-4 border-t border-white/10 pt-3.5">
                  <motion.div
                    key={capability.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-zinc-300">
                        <span className={`font-semibold tabular-nums ${activeTheme.accentText}`}>
                          {activeProject.metrics[0]?.value}
                        </span>{' '}
                        <span>{activeProject.metrics[0]?.label}</span>
                        <span aria-hidden="true" className="mx-1.5 text-white/30">
                          ·
                        </span>
                        <span className="text-zinc-400">{activeProject.client}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onFilterByCategory(capability.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-zinc-200 transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      <span>看该领域全部作品</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </motion.div>
                </div>
              </GlassCard>
            </div>
          </motion.div>

          {/* Right Column: Uncluttered Cinema-Scale Frosted Showcase Deck */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.54, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <HeroShowcaseCard
              showcases={HERO_SHOWCASES}
              activeIndex={showcaseIndex}
              isPaused={isPaused}
              cycleDurationMs={SHOWCASE_CYCLE_MS}
              onActiveIndexChange={setShowcaseIndex}
              onPauseChange={setIsPaused}
              onSelectProject={onSelectProject}
            />
          </motion.div>
        </div>

        {/* Full-Width 4-Column Frosted Glass Metric Strip */}
        <dl className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {HERO_METRICS.map((metric, idx) => {
            const accent = METRIC_ACCENTS[idx % METRIC_ACCENTS.length];
            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14 + idx * 0.05 }}
                whileHover={{ y: -3 }}
              >
                <GlassCard
                  glowColor={accent.glow}
                  accentBar={accent.bar}
                  className="h-full p-4 sm:p-5"
                >
                  <dt className="text-xs leading-snug text-zinc-300/90">{metric.label}</dt>
                  <dd className="mt-2 font-display text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl">
                    {metric.value}
                  </dd>
                </GlassCard>
              </motion.div>
            );
          })}
        </dl>
      </div>

      {/* Luminous Frosted-Glass Marquee Ribbon Divider */}
      <div
        aria-hidden="true"
        className="relative z-10 overflow-hidden border-t border-white/12 bg-[#080C1F]/65 py-3.5 backdrop-blur-xl"
      >
        <div className="animate-marquee flex items-center gap-8 text-xs tracking-wider text-zinc-300">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
            (text, idx) => (
              <span key={`${text}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
                <span>{text}</span>
                <span className="bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">
                  ◆
                </span>
              </span>
            )
          )}
        </div>
      </div>
    </section>
  );
}
