import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { CAPABILITY_NAMES, EXPERIENCES, PORTRAIT_IMAGE } from '../data/portfolioData';
import { GlassCard } from './GlassCard';

const PRINCIPLES = [
  {
    index: '01',
    accent: 'from-cyan-300 to-sky-300',
    title: '深入一线，问题导向',
    desc: '直接走进客户与终端用户现场，先拆解真实业务瓶颈，再选择最恰当的 AI、软件或视觉组合方案。',
  },
  {
    index: '02',
    accent: 'from-indigo-300 to-violet-300',
    title: '跨栈穿透，单兵可战',
    desc: `打通 ${CAPABILITY_NAMES} 六大能力，减少从需求梳理到上线的跨团队沟通。`,
  },
  {
    index: '03',
    accent: 'from-fuchsia-300 to-rose-300',
    title: '敏捷闭环，生产可用',
    desc: '从 0-1 可交互原型到高并发上线运维全流程推进，既追求前沿创意表达，也严守工程稳定性底线。',
  },
];

const EXP_ACCENTS = [
  {
    bar: 'from-indigo-400 via-cyan-400 to-sky-300',
    glow: 'rgba(56, 189, 248, 0.2)',
    text: 'text-cyan-300',
  },
  {
    bar: 'from-emerald-400 via-teal-400 to-cyan-400',
    glow: 'rgba(52, 211, 153, 0.2)',
    text: 'text-emerald-300',
  },
  {
    bar: 'from-fuchsia-400 via-pink-400 to-amber-300',
    glow: 'rgba(244, 114, 182, 0.2)',
    text: 'text-pink-300',
  },
] as const;

export function ExperienceSection() {
  const [expandedId, setExpandedId] = useState<string>(EXPERIENCES[0].id);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const toggleItem = (id: string) => {
    setExpandedId((prev) => (prev === id ? '' : id));
  };

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="scroll-mt-16 border-b border-white/10 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="bg-gradient-to-r from-fuchsia-300 via-violet-300 to-cyan-300 bg-clip-text text-sm font-semibold text-transparent">
            03. FDE 一线实战履历
          </p>
          <h2
            id="experience-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            深入业务现场，用跨界工程力完成闭环交付
          </h2>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left Column: Frosted-Glass Portrait Frame & Working Principles */}
          <div className="space-y-6 lg:col-span-5">
            <GlassCard glowColor="rgba(129, 140, 248, 0.22)" className="p-2.5">
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#090D1F]">
                {!portraitFailed ? (
                  <img
                    src={PORTRAIT_IMAGE}
                    alt="林屿在自然光混凝土设计工作室中的黑白肖像摄影"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex aspect-[4/5] w-full flex-col justify-end bg-[#11152A] p-8">
                    <p className="font-display text-2xl font-semibold text-white">林屿 · Lin Yu</p>
                    <p className="mt-1 text-sm text-zinc-300">FDE 前沿部署工程师</p>
                  </div>
                )}
              </div>
            </GlassCard>

            <GlassCard glowColor="rgba(56, 189, 248, 0.18)" className="divide-y divide-white/10 px-5 py-2">
              {PRINCIPLES.map((item) => (
                <div key={item.index} className="py-4">
                  <p className="text-sm font-semibold text-white">
                    <span
                      className={`mr-2 bg-gradient-to-r ${item.accent} bg-clip-text font-display font-bold text-transparent tabular-nums`}
                    >
                      {item.index}.
                    </span>
                    {item.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-300/85">{item.desc}</p>
                </div>
              ))}
            </GlassCard>
          </div>

          {/* Right Column: Interactive Animated Frosted-Glass Career Timeline */}
          <div className="space-y-4 lg:col-span-7">
            {EXPERIENCES.map((item, idx) => {
              const isOpen = expandedId === item.id;
              const panelId = `experience-panel-${item.id}`;
              const accent = EXP_ACCENTS[idx % EXP_ACCENTS.length];
              return (
                <GlassCard key={item.id} glowColor={accent.glow} className="overflow-hidden">
                  <div
                    aria-hidden="true"
                    className={`h-[2px] w-full bg-gradient-to-r ${accent.bar} ${
                      isOpen ? 'opacity-100' : 'opacity-40'
                    } transition-opacity duration-200`}
                  />

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-white/[0.02] sm:px-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                  >
                    <div>
                      <p className="text-xs text-zinc-300 tabular-nums">
                        <span className={`font-semibold ${accent.text}`}>{item.period}</span>{' '}
                        <span aria-hidden="true" className="text-white/30">
                          ·
                        </span>{' '}
                        {item.location}
                      </p>
                      <h3 className="mt-2 font-display text-xl font-semibold text-white">
                        {item.role}
                      </h3>
                      <p className="mt-1 text-sm text-zinc-300">{item.company}</p>
                    </div>

                    <span
                      className={`mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-zinc-200 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 border-white/30 text-white' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-white/10 px-5 pt-4 pb-6 sm:px-6">
                          <p className="text-sm leading-relaxed text-zinc-200">{item.summary}</p>

                          <ul className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-300">
                            {item.highlights.map((point, hIdx) => (
                              <li key={hIdx} className="flex gap-3">
                                <span
                                  className={`mt-0.5 font-display text-xs font-semibold ${accent.text} tabular-nums`}
                                  aria-hidden="true"
                                >
                                  0{hIdx + 1}
                                </span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>

                          <p className="mt-5 border-t border-white/10 pt-4 text-xs text-zinc-400">
                            主要技术栈：<span className="text-zinc-200">{item.stack.join(' / ')}</span>
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
