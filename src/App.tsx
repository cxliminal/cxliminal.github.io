import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type MouseEvent } from 'react';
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
  PROJECT_INQUIRY_TYPES,
  SKILLS,
  type ProjectCategory,
  type ProjectItem,
  type SkillDomainId,
  type SkillItem,
} from './data/portfolioData';
import {
  filterProjects,
  filterSkills,
  getAdjacentProjectId,
} from './utils/portfolioLogic';

function mapDomainToInquiryType(domain: ProjectItem['domain']): string {
  switch (domain) {
    case 'agent-aigc':
      return PROJECT_INQUIRY_TYPES[0];
    case 'web-service':
      return PROJECT_INQUIRY_TYPES[1];
    case 'mobile-miniapp':
      return PROJECT_INQUIRY_TYPES[2];
    case 'game-dev':
      return PROJECT_INQUIRY_TYPES[3];
    case 'design-motion':
      return PROJECT_INQUIRY_TYPES[4];
    default:
      return PROJECT_INQUIRY_TYPES[5];
  }
}

function scrollToSection(sectionId: string, behavior: ScrollBehavior = 'smooth') {
  document.getElementById(sectionId)?.scrollIntoView({ behavior, block: 'start' });
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>(() => window.location.hash === '#games' ? 'game' : 'all');
  const [gameNavigation, setGameNavigation] = useState(() => window.location.hash === '#games' ? 1 : 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [linkedSkillFilter, setLinkedSkillFilter] = useState<{
    label: string;
    projectIds: string[];
  } | null>(null);

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [activeSkillDomain, setActiveSkillDomain] = useState<SkillDomainId>('all');
  const [preselectedInquiryType, setPreselectedInquiryType] = useState<string | undefined>(
    undefined
  );

  const visibleProjects = useMemo(
    () =>
      filterProjects(PROJECTS, {
        category: activeCategory,
        searchQuery,
        projectIds: linkedSkillFilter?.projectIds ?? null,
      }),
    [activeCategory, searchQuery, linkedSkillFilter]
  );

  const visibleSkills = useMemo(
    () => filterSkills(SKILLS, activeSkillDomain),
    [activeSkillDomain]
  );

  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId]
  );

  const openGameCatalog = useCallback(() => {
    setActiveCategory('game');
    setSearchQuery('');
    setLinkedSkillFilter(null);
    setGameNavigation((navigation) => navigation + 1);
  }, []);

  useLayoutEffect(() => {
    if (gameNavigation > 0) scrollToSection('games', 'instant');
  }, [gameNavigation]);

  useEffect(() => {
    function followGameAnchor() {
      if (window.location.hash === '#games' && document.getElementById('games')?.hidden) openGameCatalog();
    }

    if (window.location.hash === '#projects') scrollToSection('projects', 'instant');
    window.addEventListener('hashchange', followGameAnchor);
    return () => window.removeEventListener('hashchange', followGameAnchor);
  }, [openGameCatalog]);

  const handleGamesLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash !== '#games') window.history.pushState(null, '', '#games');
    openGameCatalog();
  };

  const handleCategoryChange = (category: ProjectCategory) => {
    setActiveCategory(category);
    setLinkedSkillFilter(null);
  };

  const handleResetProjectFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
    setLinkedSkillFilter(null);
  };

  const handleFilterProjectsBySkill = (skill: SkillItem) => {
    setActiveCategory('all');
    setSearchQuery('');
    setLinkedSkillFilter({
      label: skill.name,
      projectIds: skill.relatedProjectIds,
    });
    scrollToSection('projects');
  };

  const handleCycleModal = (direction: 'prev' | 'next') => {
    if (!selectedProjectId) return;
    const pool = visibleProjects.length > 0 ? visibleProjects : PROJECTS;
    const nextId = getAdjacentProjectId(pool, selectedProjectId, direction);
    if (nextId) {
      setSelectedProjectId(nextId);
    }
  };

  const handleInquireSimilar = (project: ProjectItem) => {
    setSelectedProjectId(null);
    setPreselectedInquiryType(mapDomainToInquiryType(project.domain));
    scrollToSection('contact');
  };

  const handleHeroFilterByCategory = (category: ProjectCategory) => {
    setActiveCategory(category);
    setSearchQuery('');
    setLinkedSkillFilter(null);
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
              onSelectProject={(project) => setSelectedProjectId(project.id)}
              onFilterByCategory={handleHeroFilterByCategory}
              onGamesLinkClick={handleGamesLinkClick}
            />

            <ProjectsSection
              projects={visibleProjects}
              activeCategory={activeCategory}
              searchQuery={searchQuery}
              activeSkillLabel={linkedSkillFilter?.label ?? null}
              onCategoryChange={handleCategoryChange}
              onSearchChange={setSearchQuery}
              onResetFilters={handleResetProjectFilters}
              onSelectProject={(project) => setSelectedProjectId(project.id)}
            />

            <SkillsSection
              skills={visibleSkills}
              activeDomain={activeSkillDomain}
              onDomainChange={setActiveSkillDomain}
              onFilterProjectsBySkill={handleFilterProjectsBySkill}
            />

            <ExperienceSection />

            <ContactSection preselectedType={preselectedInquiryType} />
          </main>

          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProjectId(null)}
            onPrev={() => handleCycleModal('prev')}
            onNext={() => handleCycleModal('next')}
            onInquireSimilar={handleInquireSimilar}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
