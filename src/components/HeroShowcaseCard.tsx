import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Capability, CapabilityId, ProjectItem } from '../data/portfolioData';
import { getDomainTheme } from '../utils/domainTheme';
import { GlassCard } from './GlassCard';

interface HeroShowcaseCardProps {
  showcases: { capability: Capability; project: ProjectItem }[];
  activeIndex: number;
  isPaused: boolean;
  cycleDurationMs: number;
  onActiveIndexChange: (index: number) => void;
  onPauseChange: (paused: boolean) => void;
  onSelectProject: (project: ProjectItem, category: CapabilityId) => void;
}

const MOBILE_SHOWCASE_SUBTITLES: Partial<Record<CapabilityId, string>> = {
  miniapp: '轻舟生活的微信小程序覆盖商城、社区与线下扫码核销。',
  app: '轻舟生活的 iOS 和 Android APP 支持手势过渡、蓝牙硬件直连与离线缓存。',
};

export function HeroShowcaseCard({
  showcases,
  activeIndex,
  isPaused,
  cycleDurationMs,
  onActiveIndexChange,
  onPauseChange,
  onSelectProject,
}: HeroShowcaseCardProps) {
  const { capability, project: currentProject } = showcases[activeIndex];
  const theme = getDomainTheme(capability.id);

  const handleStep = (delta: number) => {
    const normalized = ((activeIndex + delta) % showcases.length + showcases.length) % showcases.length;
    onActiveIndexChange(normalized);
  };

  return (
    <div
      onMouseEnter={() => onPauseChange(true)}
      onMouseLeave={() => onPauseChange(false)}
      className="h-full"
    >
      <GlassCard
        glowColor={theme.glowColor}
        accentBar={theme.gradientBar}
        className="flex h-full min-h-[456px] flex-col justify-between p-4 sm:p-5 lg:min-h-[512px]"
      >
        {/* Top Bar: Curated Index + Clean Prev/Next Controls */}
        <div className="flex items-center justify-between gap-3 pb-3">
          <p className="text-xs font-medium text-zinc-300">
            FDE 实战精选 <span aria-hidden="true" className="text-white/30">·</span>{' '}
            <span className={`font-semibold tabular-nums ${theme.accentText}`}>
              {String(activeIndex + 1).padStart(2, '0')} / {String(showcases.length).padStart(2, '0')}
            </span>{' '}
            <span aria-hidden="true" className="text-white/30">·</span>{' '}
            <span className="text-zinc-200">{capability.label}</span>
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="切换上一个实战领域"
              onClick={() => handleStep(-1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="切换下一个实战领域"
              onClick={() => handleStep(1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Uncluttered Cinema-Grade Media Showcase */}
        <div className="relative flex-1 overflow-hidden rounded-xl border border-white/12 bg-[#070A18]/85">
          <AnimatePresence mode="wait">
            <motion.div
              key={capability.id}
              data-testid="hero-showcase-slide"
              data-project-id={currentProject.id}
              data-capability-id={capability.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col"
            >
              {/* Generous Visual Stage with Subtle Entry Scale */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0E22]">
                {currentProject.image ? (
                  <motion.img
                    key={`img-${currentProject.id}`}
                    src={currentProject.image}
                    alt={currentProject.imageAlt}
                    referrerPolicy="no-referrer"
                    initial={{ scale: 1.04 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full object-cover"
                  />
                ) : currentProject.id === 'arcstudio-product' ? (
                  <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-indigo-950/90 via-[#0E1329] to-fuchsia-950/75 p-6">
                    <span className={`text-xs font-semibold ${theme.accentText}`}>
                      {currentProject.index} · {capability.label}
                    </span>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-lg border border-white/15 bg-white/[0.06] p-3.5 backdrop-blur-md">
                        <p className="text-[11px] text-zinc-400">一线诊断</p>
                        <p className="mt-1 text-xs font-semibold text-white">流程重构</p>
                      </div>
                      <div className="rounded-lg border border-cyan-400/40 bg-cyan-400/12 p-3.5 backdrop-blur-md">
                        <p className="text-[11px] text-cyan-200">Core Hub</p>
                        <p className="mt-1 text-xs font-semibold text-white">Design Tokens</p>
                      </div>
                      <div className="rounded-lg border border-pink-400/35 bg-pink-400/10 p-3.5 backdrop-blur-md">
                        <p className="text-[11px] text-pink-200">多端同步</p>
                        <p className="mt-1 text-xs font-semibold text-white">Web / 小程序 / APP</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full flex-col justify-center gap-2 bg-gradient-to-br from-indigo-950/90 via-[#0E1329] to-fuchsia-950/75 p-6">
                    <span className={`text-xs font-semibold ${theme.accentText}`}>
                      {currentProject.index} · {capability.label}
                    </span>
                    <p className="font-display text-xl font-semibold text-white">
                      {currentProject.title}
                    </p>
                  </div>
                )}

                {/* Measured Contrast Scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070A18] via-[#070A18]/28 to-transparent"
                />

                {/* Bottom Overlay: Clean Unboxed Meta & Impact Highlight */}
                <div className="absolute right-4 bottom-3.5 left-4 flex items-end justify-between gap-3">
                  <span
                    className={`bg-gradient-to-r ${theme.gradientText} bg-clip-text text-xs font-semibold text-transparent`}
                  >
                    {currentProject.role} · {currentProject.year}
                  </span>
                  {currentProject.metrics[0] && (
                    <span className="rounded-md border border-white/15 bg-[#070A18]/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md tabular-nums">
                      {currentProject.metrics[0].value}{' '}
                      <span className="font-normal text-zinc-300">
                        {currentProject.metrics[0].label}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Editorial Footer */}
              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <h2 className="font-display text-lg font-semibold leading-snug text-white sm:text-xl">
                    {currentProject.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                    {MOBILE_SHOWCASE_SUBTITLES[capability.id] ?? currentProject.subtitle}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                  <span className="text-xs text-zinc-400">
                    {currentProject.techStack.slice(0, 3).join(' · ')}
                  </span>

                  {currentProject.liveUrl ? (
                    <a
                      href={currentProject.liveUrl}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-gradient-to-r ${theme.gradientBar} px-4 py-1.5 text-xs font-semibold text-slate-950 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300`}
                    >
                      查看完整案例 <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectProject(currentProject, capability.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-gradient-to-r ${theme.gradientBar} px-4 py-1.5 text-xs font-semibold text-slate-950 transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300`}
                    >
                      <span>查看完整案例</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Capability carousel progress */}
        <div
          aria-hidden="true"
          data-testid="hero-capability-progress"
          className="mt-3.5 grid grid-cols-6 gap-1.5"
        >
          {showcases.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <div
                key={item.capability.id}
                className="relative h-1 overflow-hidden rounded-full bg-white/10"
              >
                {isPast && (
                  <div className="h-full w-full rounded-full bg-white/35" />
                )}
                {isCurrent && (
                  <motion.div
                    key={`progress-${capability.id}-${isPaused ? 'paused' : 'run'}`}
                    initial={{ scaleX: isPaused ? 1 : 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: isPaused ? 0.2 : cycleDurationMs / 1000,
                      ease: 'linear',
                    }}
                    style={{ transformOrigin: 'left center' }}
                    className={`h-full w-full rounded-full bg-gradient-to-r ${theme.gradientBar}`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
