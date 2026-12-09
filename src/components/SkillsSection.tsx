import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  CAPABILITIES,
  CAPABILITY_NAMES,
  SKILLS,
  SKILL_DOMAINS,
  getCapability,
  type CapabilityId,
  type ProjectCategory,
} from '../data/portfolioData';
import { getDomainTheme } from '../utils/domainTheme';
import { GlassCard } from './GlassCard';

interface SkillsSectionProps {
  activeDomain: ProjectCategory;
  onDomainChange: (domain: ProjectCategory) => void;
  onViewProjects: (id: CapabilityId) => void;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleRad: number) {
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

function SkillRadarChart({
  activeDomain,
  onSelectDomain,
}: {
  activeDomain: ProjectCategory;
  onSelectDomain: (domain: ProjectCategory) => void;
}) {
  const cx = 190;
  const cy = 172;
  const maxR = 100;
  const levels = [0.25, 0.5, 0.75, 1];
  const count = CAPABILITIES.length;

  const dataPoints = CAPABILITIES.map((axis, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
    const isHighlighted = activeDomain === 'all' || axis.id === activeDomain;
    const r = (axis.score / 100) * maxR;
    const theme = getDomainTheme(axis.id);
    return {
      ...axis,
      isHighlighted,
      dotColor: theme.dotColor,
      ...polarToCartesian(cx, cy, r, angle),
      labelPos: polarToCartesian(cx, cy, maxR + 34, angle),
    };
  });

  const polygonPoints = dataPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');

  return (
    <GlassCard
      glowColor="rgba(129, 140, 248, 0.22)"
      accentBar="from-cyan-400 via-indigo-400 to-fuchsia-400"
      className="p-6"
    >

      <div className="flex items-center justify-between gap-4 border-b border-white/12 pb-4">
        <div>
          <h3 className="font-display text-base font-semibold text-white">六大能力雷达图</h3>
          <p className="mt-1 text-xs text-zinc-300/85">选择一个维度，查看对应技术栈和作品。</p>
        </div>
        <span className="bg-gradient-to-r from-cyan-300 to-fuchsia-300 bg-clip-text text-xs font-semibold text-transparent tabular-nums">
          {count} 项主轴
        </span>
      </div>

      <div className="mt-4 flex justify-center">
        <svg
          viewBox="0 0 380 344"
          className="h-auto w-full max-w-[360px]"
          role="img"
          aria-label={`六大能力雷达图，展示 ${CAPABILITY_NAMES}`}
        >
          <defs>
            <linearGradient id="radar-fill-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
              <stop offset="52%" stopColor="#818CF8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#F472B6" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id="radar-stroke-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>

          {/* Radar scale rings */}
          {levels.map((level) => {
            const ringPts = CAPABILITIES.map((_, i) => {
              const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
              const p = polarToCartesian(cx, cy, maxR * level, angle);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={level}
                points={ringPts}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />
            );
          })}

          {/* Axis Spokes */}
          {CAPABILITIES.map((axis, i) => {
            const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
            const end = polarToCartesian(cx, cy, maxR, angle);
            return (
              <line
                key={axis.id}
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="1"
              />
            );
          })}

          {/* Luminous Multi-Color Gradient Capability Polygon */}
          <polygon
            points={polygonPoints}
            fill="url(#radar-fill-gradient)"
            stroke="url(#radar-stroke-gradient)"
            strokeWidth="2.2"
          />

          {/* Interactive Vertex Nodes & Labels */}
          {dataPoints.map((pt) => (
            <g key={pt.id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={pt.isHighlighted ? 5.5 : 3.5}
                fill={pt.dotColor}
                stroke="#060814"
                strokeWidth="1.8"
              />
              <text
                x={pt.labelPos.x}
                y={pt.labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={pt.isHighlighted ? '#FAFAFA' : '#71717A'}
                fontSize="11"
                fontWeight={pt.isHighlighted ? '600' : '400'}
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Accessible Axis Quick Buttons */}
      <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/12 pt-4">
        {CAPABILITIES.map((axis) => {
          const active = activeDomain === axis.id;
          const theme = getDomainTheme(axis.id);
          return (
            <button
              key={axis.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectDomain(active ? 'all' : axis.id)}
              className={`flex min-h-[38px] items-center justify-between rounded-xl px-3 py-1.5 text-xs transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                active
                  ? `text-white ring-1 ${theme.ringActive}`
                  : 'bg-white/[0.04] text-zinc-200 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: theme.dotColor }}
                />
                <span>{axis.label}</span>
              </span>
              <span className="font-semibold text-zinc-300 tabular-nums">{axis.score}</span>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}

export function SkillsSection({
  activeDomain,
  onDomainChange,
  onViewProjects,
}: SkillsSectionProps) {
  const capabilities = activeDomain === 'all' ? CAPABILITIES : [getCapability(activeDomain)];

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-16 border-b border-white/10 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="bg-gradient-to-r from-emerald-300 via-cyan-300 to-indigo-300 bg-clip-text text-sm font-semibold text-transparent">
              02. 能力矩阵
            </p>
            <h2
              id="skills-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              六大能力
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-zinc-300/90">
            按 {CAPABILITY_NAMES} 查看技术栈和相关作品。
          </p>
        </motion.div>

        {/* Frosted-Glass Sliding Domain Filter Row */}
        <div className="glass-panel-soft mt-8 rounded-2xl p-3 sm:p-3.5">
          <div
            role="tablist"
            aria-label="按技能领域筛选"
            className="flex flex-wrap items-center gap-1.5"
          >
            {SKILL_DOMAINS.map((domain) => {
              const selected = activeDomain === domain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onDomainChange(domain.id)}
                  className={`relative min-h-[40px] rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                    selected
                      ? 'text-white'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="skill-active-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl border border-indigo-300/40 bg-gradient-to-r from-indigo-500/45 via-cyan-500/35 to-emerald-400/30 shadow-[0_0_20px_-6px_rgba(99,102,241,0.7)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{domain.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left: Interactive Frosted-Glass SVG Capability Radar */}
          <div className="lg:col-span-5">
            <SkillRadarChart activeDomain={activeDomain} onSelectDomain={onDomainChange} />
          </div>

          {/* Right: Frosted-Glass Skill Cards with Animated Gradient Bars */}
          <div className="space-y-4 lg:col-span-7">
            {capabilities.map((capability, idx) => {
              const skill = SKILLS[capability.id];
              const theme = getDomainTheme(capability.id);
              return (
                <motion.div
                  key={capability.id}
                  data-capability-id={capability.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.36, delay: Math.min(idx * 0.04, 0.2) }}
                >
                  <GlassCard glowColor={theme.glowColor} className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {skill.name}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-300/85">
                          <span className={theme.accentText}>{capability.label}</span>{' '}
                          <span aria-hidden="true" className="text-white/30">
                            ·
                          </span>{' '}
                          {skill.years}
                        </p>
                      </div>
                      <span
                        className={`bg-gradient-to-r ${theme.gradientText} bg-clip-text font-display text-base font-bold text-transparent tabular-nums`}
                      >
                        {capability.score}%
                      </span>
                    </div>

                    {/* Animated Domain-Gradient Proficiency Track */}
                    <div
                      aria-hidden="true"
                      className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/10"
                    >
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: capability.score / 100 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full origin-left rounded-full bg-gradient-to-r ${theme.gradientBar}`}
                      />
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-zinc-300/90">
                      {skill.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-xs">
                      <span className="text-zinc-400">{skill.tools.join(' / ')}</span>
                      <button
                        type="button"
                        onClick={() => onViewProjects(capability.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1 font-semibold ${theme.accentText} transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400`}
                      >
                        <span>查看相关作品</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
