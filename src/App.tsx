import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { MotionConfig } from 'motion/react';
import { ContactSection } from './components/ContactSection';
import { ExperienceSection } from './components/ExperienceSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import {
  PROJECTS,
  getCapability,
  type CapabilityId,
  type ProjectCategory,
} from './data/portfolioData';
import {
  filterProjects,
  getAdjacentProjectId,
} from './utils/portfolioLogic';

const SECTIONS_AFTER_GAMES = ['skills', 'experience', 'contact'];

function scrollToSection(sectionId: string, behavior: ScrollBehavior = 'smooth') {
  document.getElementById(sectionId)?.scrollIntoView({ behavior, block: 'start' });
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>(() => window.location.hash === '#games' ? 'game' : 'all');
  const [gameNavigation, setGameNavigation] = useState(() => window.location.hash === '#games' ? 1 : 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<{ id: string; category: ProjectCategory } | null>(null);
  const [activeSkillDomain, setActiveSkillDomain] = useState<ProjectCategory>('all');
  const [suggestedInquiry, setSuggestedInquiry] = useState<{ type: string }>();
  const initialSection = useRef(window.location.hash.slice(1));

  const visibleProjects = useMemo(
    () => filterProjects(PROJECTS, { category: activeCategory, searchQuery }),
    [activeCategory, searchQuery]
  );
  const project = PROJECTS.find(({ id }) => id === selectedProject?.id) ?? null;
  const projectCapability = project?.categories.find((id) => id === selectedProject?.category) ?? project?.categories[0];

  const openGameCatalog = useCallback(() => {
    setActiveCategory('game');
    setSearchQuery('');
    setGameNavigation((navigation) => navigation + 1);
  }, []);

  useLayoutEffect(() => {
    if (gameNavigation > 0) scrollToSection('games', 'instant');
  }, [gameNavigation]);

  const handleGameCatalogSettled = useCallback(() => {
    const section = initialSection.current;
    initialSection.current = '';
    if (SECTIONS_AFTER_GAMES.includes(section) && window.location.hash === `#${section}`) {
      scrollToSection(section, 'instant');
    }
  }, []);

  useEffect(() => {
    function followGameAnchor() {
      if (window.location.hash === '#games' && document.getElementById('games')?.hidden) openGameCatalog();
    }

    const section = window.location.hash.slice(1);
    if (section === 'projects' || SECTIONS_AFTER_GAMES.includes(section)) scrollToSection(section, 'instant');

    // The catalog can grow below the viewport while an initial link is still loading.
    const listeners = new AbortController();
    function cancelInitialScroll() {
      initialSection.current = '';
    }
    if (SECTIONS_AFTER_GAMES.includes(section)) {
      for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
        window.addEventListener(event, cancelInitialScroll, { passive: true, once: true, signal: listeners.signal });
      }
    }
    window.addEventListener('hashchange', followGameAnchor);
    return () => {
      listeners.abort();
      window.removeEventListener('hashchange', followGameAnchor);
    };
  }, [openGameCatalog]);

  const handleGamesLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash !== '#games') window.history.pushState(null, '', '#games');
    openGameCatalog();
  };

  const handleResetProjectFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
  };

  const handleCycleModal = (direction: 'prev' | 'next') => {
    if (!selectedProject) return;
    const pool = visibleProjects.length > 0 ? visibleProjects : PROJECTS;
    const nextId = getAdjacentProjectId(pool, selectedProject.id, direction);
    if (nextId) setSelectedProject({ ...selectedProject, id: nextId });
  };

  const handleInquireSimilar = () => {
    if (!projectCapability) return;
    setSelectedProject(null);
    setSuggestedInquiry({ type: getCapability(projectCapability).inquiryType });
    scrollToSection('contact');
  };

  const showProjectsInCategory = (category: CapabilityId) => {
    setActiveCategory(category);
    setSearchQuery('');
    scrollToSection('projects');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#060814] text-[#FAFAFA]">
        {/* Persistent Multi-Color Ambient Aurora Backdrop for Frosted Glass Refraction */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div
            className="animate-aurora-a absolute -top-40 -left-32 h-[640px] w-[640px] rounded-full opacity-90"
            style={{
              background:
                'radial-gradient(circle, rgba(79, 70, 229, 0.34) 0%, rgba(79, 70, 229, 0.08) 45%, transparent 72%)',
            }}
          />
          <div
            className="animate-aurora-b absolute top-[22%] -right-36 h-[680px] w-[680px] rounded-full opacity-90"
            style={{
              background:
                'radial-gradient(circle, rgba(6, 182, 212, 0.28) 0%, rgba(56, 189, 248, 0.07) 46%, transparent 72%)',
            }}
          />
          <div
            className="animate-aurora-a absolute top-[58%] -left-32 h-[620px] w-[620px] rounded-full opacity-90"
            style={{
              background:
                'radial-gradient(circle, rgba(217, 70, 239, 0.24) 0%, rgba(244, 114, 182, 0.06) 46%, transparent 72%)',
            }}
          />
          <div
            className="animate-aurora-b absolute -bottom-40 right-[12%] h-[600px] w-[600px] rounded-full opacity-90"
            style={{
              background:
                'radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, rgba(52, 211, 153, 0.05) 45%, transparent 72%)',
            }}
          />
        </div>

        <div className="relative z-10">
          <Navbar onContactClick={() => scrollToSection('contact')} onGamesLinkClick={handleGamesLinkClick} />

          <main>
            <HeroSection
              onExploreProjects={() => scrollToSection('projects')}
              onExploreSkills={() => scrollToSection('skills')}
              onSelectProject={(item, category) => setSelectedProject({ id: item.id, category })}
              onFilterByCategory={showProjectsInCategory}
              onGamesLinkClick={handleGamesLinkClick}
            />

            <ProjectsSection
              projects={visibleProjects}
              activeCategory={activeCategory}
              searchQuery={searchQuery}
              onCategoryChange={setActiveCategory}
              onSearchChange={setSearchQuery}
              onResetFilters={handleResetProjectFilters}
              onSelectProject={(item) => setSelectedProject({ id: item.id, category: activeCategory })}
              onGameCatalogSettled={handleGameCatalogSettled}
            />

            <SkillsSection
              activeDomain={activeSkillDomain}
              onDomainChange={setActiveSkillDomain}
              onViewProjects={showProjectsInCategory}
            />

            <ExperienceSection />

            <ContactSection suggestedInquiry={suggestedInquiry} />
          </main>

          <ProjectModal
            project={project}
            capability={projectCapability}
            onClose={() => setSelectedProject(null)}
            onPrev={() => handleCycleModal('prev')}
            onNext={() => handleCycleModal('next')}
            onInquireSimilar={handleInquireSimilar}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
