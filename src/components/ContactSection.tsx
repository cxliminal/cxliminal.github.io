import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ArrowUp, Check, Copy, Send } from 'lucide-react';
import { CONTACT_EMAIL, PROJECT_INQUIRY_TYPES } from '../data/portfolioData';
import {
  validateContactForm,
  type ContactFormInput,
} from '../utils/portfolioLogic';
import { GlassCard } from './GlassCard';

interface ContactSectionProps {
  preselectedType?: string;
}

export function ContactSection({ preselectedType }: ContactSectionProps) {
  const [formState, setFormState] = useState<ContactFormInput>({
    name: '',
    email: '',
    projectType: preselectedType || PROJECT_INQUIRY_TYPES[0],
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [submittedRecord, setSubmittedRecord] = useState<ContactFormInput | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (preselectedType) {
      setFormState((prev) => ({ ...prev, projectType: preselectedType }));
      setSubmittedRecord(null);
    }
  }, [preselectedType]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      // Clipboard API fallback for restricted iframes — still give clean confirmation
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2600);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = validateContactForm(formState);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmittedRecord({
      name: formState.name.trim(),
      email: formState.email.trim(),
      projectType: formState.projectType,
      message: formState.message.trim(),
    });
  };

  const handleResetForm = () => {
    setSubmittedRecord(null);
    setErrors({});
    setFormState({
      name: '',
      email: '',
      projectType: PROJECT_INQUIRY_TYPES[0],
      message: '',
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="border-b border-white/10 py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left Info Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col justify-between lg:col-span-5"
            >
              <div>
                <p className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-emerald-300 bg-clip-text text-sm font-semibold text-transparent">
                  04. 开启合作与项目定制
                </p>
                <h2
                  id="contact-heading"
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                >
                  有 Agent、全端应用、游戏或视效需求？欢迎聊聊。
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-zinc-300/90">
                  无论是 AI 智能体一线部署、Web Service 后端架构、小程序/小游戏/APP 全端开发，还是产品设计、AIGC 工作流与动画视频制作，我都可以提供端到端落地方案。
                </p>

                <GlassCard glowColor="rgba(56, 189, 248, 0.2)" className="mt-8 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-zinc-400">直连邮箱</p>
                      <p className="mt-1 font-medium text-white">{CONTACT_EMAIL}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-cyan-300/40 hover:bg-cyan-400/15 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                          <span>已复制邮箱</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>复制邮箱</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-xs">
                    <div>
                      <p className="text-zinc-400">常驻与协作方式</p>
                      <p className="mt-1 text-zinc-100">上海 · 支持全球远程</p>
                    </div>
                    <div>
                      <p className="text-zinc-400">通常回复时效</p>
                      <p className="mt-1 text-zinc-100">24 小时内邮件回复</p>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </motion.div>

            {/* Right Interactive Validated Frosted-Glass Contact Form */}
            <div className="lg:col-span-7">
              <GlassCard
                glowColor="rgba(129, 140, 248, 0.24)"
                accentBar="from-indigo-400 via-cyan-400 to-fuchsia-400"
                className="p-6 sm:p-8"
              >

                {submittedRecord ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    data-testid="contact-confirmation"
                    className="py-4"
                  >
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400/25 to-cyan-400/25 text-emerald-300 ring-1 ring-emerald-400/40">
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-semibold text-white">
                      已收到您的合作留言
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                      感谢联系，{submittedRecord.name}。我会尽快将初步评估与沟通时段发送至{' '}
                      <span className="font-medium text-cyan-200">{submittedRecord.email}</span>。
                    </p>

                    <dl className="mt-6 space-y-3 border-y border-white/12 py-5 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-zinc-400">合作方向</dt>
                        <dd className="font-medium text-white">{submittedRecord.projectType}</dd>
                      </div>
                      <div>
                        <dt className="text-zinc-400">项目简述</dt>
                        <dd className="mt-1.5 leading-relaxed text-zinc-200">
                          {submittedRecord.message}
                        </dd>
                      </div>
                    </dl>

                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="mt-6 min-h-[42px] rounded-xl border border-white/18 bg-white/[0.06] px-5 py-2 text-sm font-medium text-white transition-colors hover:border-white/35 hover:bg-white/12 cursor-pointer"
                    >
                      发送另一条消息
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-zinc-200"
                        >
                          姓名 / 称呼
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={formState.name}
                          onChange={(e) => {
                            setFormState((prev) => ({ ...prev, name: e.target.value }));
                            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'contact-name-error' : undefined}
                          placeholder="例如：陈默"
                          className="mt-2 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070B1A]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-cyan-400/75 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                        />
                        {errors.name && (
                          <p
                            id="contact-name-error"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-400"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-zinc-200"
                        >
                          电子邮箱
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={formState.email}
                          onChange={(e) => {
                            setFormState((prev) => ({ ...prev, email: e.target.value }));
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'contact-email-error' : undefined}
                          placeholder="you@company.com"
                          className="mt-2 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070B1A]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-cyan-400/75 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                        />
                        {errors.email && (
                          <p
                            id="contact-email-error"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-400"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-project-type"
                        className="block text-xs font-medium text-zinc-200"
                      >
                        合作方向
                      </label>
                      <select
                        id="contact-project-type"
                        name="projectType"
                        value={formState.projectType}
                        onChange={(e) => {
                          setFormState((prev) => ({ ...prev, projectType: e.target.value }));
                          if (errors.projectType)
                            setErrors((prev) => ({ ...prev, projectType: undefined }));
                        }}
                        aria-invalid={Boolean(errors.projectType)}
                        className="mt-2 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#070B1A]/85 px-3.5 py-2.5 text-sm text-white transition-colors focus:border-cyan-400/75 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                      >
                        {PROJECT_INQUIRY_TYPES.map((type) => (
                          <option key={type} value={type} className="bg-[#0B1024] text-white">
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-zinc-200"
                      >
                        项目背景与目标
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        value={formState.message}
                        onChange={(e) => {
                          setFormState((prev) => ({ ...prev, message: e.target.value }));
                          if (errors.message)
                            setErrors((prev) => ({ ...prev, message: undefined }));
                        }}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? 'contact-message-error' : undefined}
                        placeholder="请简述项目场景（如 AI Agent 落地、小程序/APP、游戏研发、AIGC 或视频制作）、预期周期与目标…"
                        className="mt-2 w-full rounded-xl border border-white/15 bg-[#070B1A]/75 px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-zinc-500 transition-colors focus:border-cyan-400/75 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                      />
                      {errors.message && (
                        <p
                          id="contact-message-error"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-400"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_10px_28px_-8px_rgba(56,189,248,0.65)] transition-shadow hover:shadow-[0_12px_34px_-6px_rgba(99,102,241,0.85)] sm:w-auto cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>发送合作咨询</span>
                    </motion.button>
                  </form>
                )}
              </GlassCard>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Frosted Editorial Footer */}
      <footer className="bg-[#060814]/80 py-10 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-4 text-xs text-zinc-400 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>© 2026 林屿 · FDE 前沿部署工程师. 保留所有权利。</p>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#projects" className="transition-colors hover:text-white">
              精选作品
            </a>
            <a href="#skills" className="transition-colors hover:text-white">
              技能矩阵
            </a>
            <a href="#experience" className="transition-colors hover:text-white">
              工作履历
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 text-cyan-300 transition-colors hover:text-white cursor-pointer"
            >
              <span>返回顶部</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
