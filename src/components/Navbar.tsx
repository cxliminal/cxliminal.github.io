import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onContactClick: () => void;
  onGamesLinkClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const NAV_LINKS = [
  { href: '#projects', label: '精选作品' },
  { href: '/soulstack/', label: 'SoulStack' },
  { href: '/yingce/', label: '赢策' },
  { href: '#games', label: '小游戏' },
  { href: '#skills', label: '六大能力' },
  { href: '#experience', label: '工作履历' },
  { href: '#contact', label: '联系合作' },
] as const;

export function Navbar({ onContactClick, onGamesLinkClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  const handlePrimaryCta = () => {
    setMobileMenuOpen(false);
    onContactClick();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/12 bg-[#060814]/65 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-base font-semibold tracking-tight text-white transition-opacity duration-150 hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
        >
          <span>林屿</span>
          <span
            aria-hidden="true"
            className="mx-1.5 bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 bg-clip-text text-transparent"
          >
            ·
          </span>
          <span className="bg-gradient-to-r from-cyan-300 via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent">
            FDE
          </span>
        </a>

        {/* Desktop navigation */}
        <nav
          aria-label="主导航"
          className="hidden items-center gap-5 text-sm font-medium text-zinc-300 lg:flex lg:gap-6 xl:gap-8"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={item.href === '#games' ? onGamesLinkClick : undefined}
              className="relative py-1 text-zinc-300 transition-colors duration-150 hover:text-white whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-gradient-to-r after:from-cyan-400 after:via-indigo-400 after:to-fuchsia-400 after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handlePrimaryCta}
            className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 px-4.5 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_24px_-4px_rgba(56,189,248,0.55)] transition-shadow duration-200 hover:shadow-[0_0_30px_-2px_rgba(99,102,241,0.75)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            预约交流
          </motion.button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-zinc-100 transition-colors duration-150 hover:border-white/30 hover:bg-white/12 lg:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Aurora Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400"
      />

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="移动端导航"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t border-white/12 bg-[#080C1F]/92 px-4 py-4 backdrop-blur-2xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    handleLinkClick();
                    if (item.href === '#games') onGamesLinkClick(event);
                  }}
                  className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium text-zinc-200 transition-colors duration-150 hover:bg-white/8 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 cursor-pointer"
              >
                预约交流
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
