import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Search, X } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolioData';
import { getDomainTheme } from '../utils/domainTheme';
import { GamesSection } from './GamesSection';
import { GlassCard } from './GlassCard';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  searchQuery: string;
  activeSkillLabel: string | null;
  onCategoryChange: (category: ProjectCategory) => void;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

const PROJECT_CARD_LINK_CLASS = 'group relative flex h-full w-full flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400';

function ProductBlueprintDiagram() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1028] via-[#0B0F22] to-[#1A1030] p-6">
      <svg
        viewBox="0 0 420 260"
        className="h-full w-full max-h-[240px]"
        role="img"
        aria-label="ArcStudio 端到端产品设计架构与多端变量同步蓝图"
      >
        <defs>
          <linearGradient id="fde-flow-edge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#818CF8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0.9" />
          </linearGradient>
          <pattern id="fde-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="420" height="260" fill="url(#fde-grid)" />
        {/* Architecture Flow Lines */}
        <path
          d="M 122 82 C 165 82, 165 130, 198 130"
          fill="none"
          stroke="url(#fde-flow-edge)"
          strokeWidth="2.2"
        />
        <path
          d="M 122 180 C 165 180, 165 138, 198 138"
          fill="none"
          stroke="#38BDF8"
          strokeOpacity="0.8"
          strokeWidth="1.8"
        />
        <path
          d="M 304 126 C 328 126, 330 78, 346 78"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.8"
        />
        <path
          d="M 304 134 C 328 134, 330 134, 346 134"
          fill="none"
          stroke="#F472B6"
          strokeWidth="2"
        />
        <path
          d="M 304 142 C 328 142, 330 190, 346 190"
          fill="none"
          stroke="#34D399"
          strokeWidth="1.8"
        />

        {/* Discovery Input */}
        <rect
          x="18"
          y="54"
          width="104"
          height="56"
          rx="10"
          fill="rgba(18, 24, 48, 0.85)"
          stroke="rgba(129, 140, 248, 0.45)"
        />
        <text x="30" y="77" fill="#94A3B8" fontSize="10">
          FDE 一线诊断
        </text>
        <text x="30" y="95" fill="#FAFAFA" fontSize="12" fontWeight="600">
          业务流程重构
        </text>

        {/* Interactive Prototype Input */}
        <rect
          x="18"
          y="152"
          width="104"
          height="56"
          rx="10"
          fill="rgba(18, 24, 48, 0.85)"
          stroke="rgba(56, 189, 248, 0.45)"
        />
        <text x="30" y="175" fill="#94A3B8" fontSize="10">
          Figma 原型
        </text>
        <text x="30" y="193" fill="#FAFAFA" fontSize="12" fontWeight="600">
          Design Tokens
        </text>

        {/* Central System Hub */}
        <rect
          x="198"
          y="96"
          width="106"
          height="76"
          rx="12"
          fill="rgba(28, 34, 72, 0.9)"
          stroke="url(#fde-flow-edge)"
          strokeWidth="1.8"
        />
        <text x="212" y="122" fill="#7DD3FC" fontSize="10">
          ArcStudio Core
        </text>
        <text x="212" y="143" fill="#FFFFFF" fontSize="12" fontWeight="600">
          多端设计系统
        </text>
        <text x="212" y="159" fill="#F9A8D4" fontSize="10">
          +54% 首日激活
        </text>

        {/* 3 Multi-platform targets */}
        <rect
          x="346"
          y="60"
          width="58"
          height="34"
          rx="8"
          fill="rgba(18, 24, 48, 0.88)"
          stroke="rgba(56,189,248,0.65)"
        />
        <text x="375" y="81" textAnchor="middle" fill="#FAFAFA" fontSize="11">
          Web
        </text>

        <rect
          x="346"
          y="117"
          width="58"
          height="34"
          rx="8"
          fill="rgba(36, 18, 44, 0.88)"
          stroke="rgba(244,114,182,0.75)"
        />
        <text x="375" y="138" textAnchor="middle" fill="#FAFAFA" fontSize="11">
          小程序
        </text>

        <rect
          x="346"
          y="174"
          width="58"
          height="34"
          rx="8"
          fill="rgba(14, 34, 34, 0.88)"
          stroke="rgba(52,211,153,0.65)"
        />
        <text x="375" y="195" textAnchor="middle" fill="#FAFAFA" fontSize="11">
          APP
        </text>
      </svg>
    </div>
  );
}

function ProjectCardMedia({ project }: { project: ProjectItem }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!project.image && project.id === 'arcstudio-product') {
    return <ProductBlueprintDiagram />;
  }

  if (!project.image || imgFailed) {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#0E1328] p-6">
        <span className="font-display text-xs text-zinc-400 tabular-nums">{project.index}</span>
        <div>
          <p className="font-display text-lg font-semibold text-white">{project.title}</p>
          <p className="mt-1 text-xs text-zinc-400">{project.categoryLabel}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={project.image}
      alt={project.imageAlt}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
    />
  );
}

export function ProjectsSection({
  projects,
  activeCategory,
  searchQuery,
  activeSkillLabel,
  onCategoryChange,
  onSearchChange,
  onResetFilters,
  onSelectProject,
}: ProjectsSectionProps) {
  const hasFilters =
    activeCategory !== 'all' || searchQuery.trim().length > 0 || activeSkillLabel !== null;
  const showGames = activeSkillLabel === null && (activeCategory === 'all' || activeCategory === 'game');

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-16 border-b border-white/10 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-300 bg-clip-text text-sm font-semibold text-transparent">
              01. FDE 实战项目矩阵
            </p>
            <h2
              id="projects-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              从 AI 智能体到游戏与全端产品落地
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-zinc-300/90">
            按类型浏览项目案例、赢策专题和可直接试玩的小游戏。
          </p>
        </motion.div>

        {/* Frosted-Glass Interactive Filter Bar & Search */}
        <div className="glass-panel-soft mt-10 flex flex-col gap-4 rounded-2xl p-3.5 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="按项目类别筛选"
            className="flex flex-wrap items-center gap-1.5"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const selected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onCategoryChange(category.id)}
                  className={`relative min-h-[40px] rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                    selected
                      ? 'text-white'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="project-active-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-indigo-500/45 via-blue-500/40 to-cyan-400/35 shadow-[0_0_20px_-6px_rgba(56,189,248,0.65)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{category.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <label htmlFor="project-search-input" className="sr-only">
                搜索项目名称或技术栈
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                id="project-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="搜索技术栈或关键词…"
                className="min-h-[40px] w-full rounded-xl border border-white/14 bg-[#070B1A]/75 py-2 pr-9 pl-10 text-sm text-white placeholder:text-zinc-400 transition-colors focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="清空搜索关键词"
                  onClick={() => onSearchChange('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <span className="text-xs font-medium text-zinc-300 tabular-nums whitespace-nowrap">
              {projects.length} 个项目案例
            </span>
          </div>
        </div>

        {activeCategory === 'game' && (
          <a href="#games" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-cyan-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400">
            浏览可试玩的小游戏 <ArrowDown className="size-4" aria-hidden="true" />
          </a>
        )}

        {/* Active Cross-Skill Filter Indicator */}
        {activeSkillLabel && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-400/40 bg-gradient-to-r from-indigo-500/18 via-cyan-500/15 to-fuchsia-500/12 px-4 py-3 text-sm text-zinc-100 backdrop-blur-xl"
          >
            <span>
              当前按技能关联筛选：<strong className="font-semibold text-white">{activeSkillLabel}</strong>
            </span>
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-semibold text-cyan-300 underline underline-offset-4 hover:text-white cursor-pointer"
            >
              显示全部项目
            </button>
          </motion.div>
        )}

        {/* Dynamic Frosted-Glass Bento Grid */}
        {projects.length === 0 && !showGames && (
          <GlassCard className="mt-12 flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold text-white">
              没有找到匹配的项目案例
            </p>
            <p className="mt-2 text-sm text-zinc-300">
              试试更换搜索关键词，或重置当前筛选条件查看全部作品。
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-6 min-h-[42px] rounded-xl bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950 transition-transform hover:scale-[1.03] cursor-pointer"
              >
                重置筛选条件
              </button>
            )}
          </GlassCard>
        )}
        {projects.length > 0 && (
          <div
            data-testid="projects-grid"
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {projects.map((project, idx) => {
              const spanWide =
                project.featured &&
                activeCategory === 'all' &&
                !searchQuery.trim() &&
                !activeSkillLabel;
              const theme = getDomainTheme(project.domain);
              const cardContent = (
                <>
                  {/* Visual Media Surface */}
                  <div
                    className={`relative w-full overflow-hidden bg-[#090D1F] ${
                      spanWide ? 'aspect-[16/9]' : 'aspect-[4/3]'
                    }`}
                  >
                    <ProjectCardMedia project={project} />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1024] via-[#0B1024]/20 to-transparent"
                    />
                  </div>

                  {/* Clean Unboxed Editorial Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-4 text-xs tabular-nums">
                        <span className="text-zinc-300">
                          <span className={`font-semibold ${theme.accentText}`}>
                            {project.index}
                          </span>{' '}
                          <span aria-hidden="true" className="text-white/30">
                            ·
                          </span>{' '}
                          {project.year}{' '}
                          <span aria-hidden="true" className="text-white/30">
                            ·
                          </span>{' '}
                          <span className={theme.accentText}>{project.categoryLabel}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-zinc-200 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white">
                          <span>{project.liveUrl ? '查看专题' : '案例详情'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-white">
                        {project.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-300/85">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4 text-xs">
                      <span className="text-zinc-400">
                        {project.techStack.slice(0, 4).join(' / ')}
                      </span>
                      <span
                        className={`bg-gradient-to-r ${theme.gradientText} bg-clip-text font-semibold text-transparent tabular-nums`}
                      >
                        {project.metrics[0]?.value} {project.metrics[0]?.label}
                      </span>
                    </div>
                  </div>
                </>
              );

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.42, delay: Math.min(idx * 0.05, 0.25) }}
                  whileHover={{ y: -5 }}
                  className={spanWide ? 'md:col-span-2' : 'col-span-1'}
                >
                  <GlassCard
                    glowColor={theme.glowColor}
                    accentBar={theme.gradientBar}
                    className="h-full transition-colors duration-200 hover:border-white/25"
                  >
                    {project.liveUrl ? (
                      <a href={project.liveUrl} aria-label={`查看专题：${project.title}`} className={PROJECT_CARD_LINK_CLASS}>
                        {cardContent}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        aria-label={`查看案例详情：${project.title}`}
                        className={PROJECT_CARD_LINK_CLASS}
                      >
                        {cardContent}
                      </button>
                    )}
                  </GlassCard>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
      <GamesSection hidden={!showGames} projectQuery={searchQuery} />
    </section>
  );
}
