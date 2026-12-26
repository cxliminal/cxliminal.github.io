import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { getProjectCategoryLabel, type CapabilityId, type ProjectItem } from '../data/portfolioData';
import { getDomainTheme } from '../utils/domainTheme';

interface ProjectModalProps {
  project: ProjectItem | null;
  capability?: CapabilityId;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onInquireSimilar: () => void;
}

export function ProjectModal({
  project,
  capability,
  onClose,
  onPrev,
  onNext,
  onInquireSimilar,
}: ProjectModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onNext();
      } else if (e.key === 'ArrowLeft') {
        onPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onNext, onPrev]);

  const theme = capability ? getDomainTheme(capability) : null;
  const primaryActionClass = theme
    ? `inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-gradient-to-r ${theme.gradientBar} px-4 py-2 text-xs font-semibold text-slate-950 transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer`
    : '';

  return (
    <AnimatePresence>
      {project && theme && (
        <motion.div
          key="project-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040611]/82 p-3 backdrop-blur-xl sm:p-6"
          onClick={onClose}
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="glass-panel relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#0B1024]/88 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Domain Gradient Rim */}
            <div
              aria-hidden="true"
              className={`h-[3px] w-full bg-gradient-to-r ${theme.gradientBar}`}
            />

            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/12 px-5 py-4 sm:px-8">
              <p className="text-xs text-zinc-300 tabular-nums">
                <span className={`font-semibold ${theme.accentText}`}>{project.index}</span>{' '}
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>{' '}
                {project.year}{' '}
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>{' '}
                <span className={theme.accentText}>{getProjectCategoryLabel(project)}</span>
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭案例详情"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Case Study Content */}
            <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
              <h2
                id="project-modal-title"
                className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {project.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-300 sm:text-base">{project.subtitle}</p>

              {/* Clean Unboxed Project Meta */}
              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-white/12 py-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-zinc-400">担任角色</dt>
                  <dd className="mt-1 font-medium text-zinc-100">{project.role}</dd>
                </div>
                <div>
                  <dt className="text-zinc-400">合作方</dt>
                  <dd className="mt-1 font-medium text-zinc-100">{project.client}</dd>
                </div>
                <div>
                  <dt className="text-zinc-400">项目周期</dt>
                  <dd className="mt-1 font-medium text-zinc-100 tabular-nums">
                    {project.duration}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-400">交付年份</dt>
                  <dd className="mt-1 font-medium text-zinc-100 tabular-nums">{project.year}</dd>
                </div>
              </dl>

              {/* High-Resolution Visual Frame */}
              <div className="mt-6 overflow-hidden rounded-xl border border-white/12 bg-[#070B1A]">
                {project.image && !imgFailed ? (
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="aspect-[16/9] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/9] w-full flex-col justify-between bg-gradient-to-br from-indigo-950/90 via-[#0E1329] to-fuchsia-950/75 p-8">
                    <span className={`font-display text-xs font-semibold ${theme.accentText} tabular-nums`}>
                      {project.index} · {getProjectCategoryLabel(project)}
                    </span>
                    <div>
                      <p className="font-display text-2xl font-semibold text-white">
                        {project.title}
                      </p>
                      <p className="mt-2 max-w-xl text-sm text-zinc-300">{project.subtitle}</p>
                    </div>
                  </div>
                )}
              </div>

              {project.gallery && project.gallery.length > 0 && (
                <div className="mt-8">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">产品界面与能力切片</h3>
                      <p className="mt-1 text-xs text-zinc-400">从核心工作台到权限与移动端入口，展示真实运行界面。</p>
                    </div>
                    <span className="text-xs tabular-nums text-zinc-500">{project.gallery.length} 张</span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {project.gallery.map((item) => (
                      <figure key={item.src} className="overflow-hidden rounded-xl border border-white/12 bg-[#070B1A]">
                        <img
                          src={item.src}
                          alt={item.alt}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                        />
                      </figure>
                    ))}
                  </div>
                </div>
              )}

              {/* Frosted Quantitative Impact Metrics */}
              <dl className="mt-8 grid grid-cols-1 gap-4 border-b border-white/12 pb-8 sm:grid-cols-3">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur-md"
                  >
                    <dt className="text-xs text-zinc-300">{metric.label}</dt>
                    <dd
                      className={`mt-1.5 bg-gradient-to-r ${theme.gradientText} bg-clip-text font-display text-2xl font-bold text-transparent tabular-nums`}
                    >
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Structured Editorial Case Study Narrative */}
              <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-200">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">背景与挑战</h3>
                  <p className="mt-2 text-zinc-300">{project.challenge}</p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    核心架构与技术实现
                  </h3>
                  <p className="mt-2 text-zinc-300">{project.architecture}</p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    量化成果与价值
                  </h3>
                  <p className="mt-2 text-zinc-300">{project.outcome}</p>
                </div>
              </div>

              {/* Clean Unboxed Tech Stack Row */}
              <div className="mt-8 border-t border-white/12 pt-5 text-xs text-zinc-300">
                <span className="text-zinc-400">核心技术栈：</span>
                <span className="ml-2 text-white">{project.techStack.join(' · ')}</span>
              </div>
            </div>

            {/* Modal Footer Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 bg-[#070B1A]/85 px-5 py-4 backdrop-blur-xl sm:px-8">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>上一个项目</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>下一个项目</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={primaryActionClass}
                >
                  <span>查看 GitHub 源码</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : project.liveUrl ? (
                <a href={project.liveUrl} className={primaryActionClass}>
                  <span>查看专题</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <button type="button" onClick={onInquireSimilar} className={primaryActionClass}>
                  <span>洽谈同类项目</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
