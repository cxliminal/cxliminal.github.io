import { useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { ContactSection } from './components/ContactSection';
import { ExperienceSection } from './components/ExperienceSection';
import { GamesSection } from './components/GamesSection';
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

function mapCategoryToInquiryType(category: ProjectItem['category']): string {
  switch (category) {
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

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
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

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    setPreselectedInquiryType(mapCategoryToInquiryType(project.category));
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
          <Navbar onContactClick={() => scrollToSection('contact')} />

          <main>
            <HeroSection
              onExploreProjects={() => scrollToSection('projects')}
              onExploreSkills={() => scrollToSection('skills')}
              onSelectProject={(project) => setSelectedProjectId(project.id)}
              onFilterByCategory={handleHeroFilterByCategory}
            />

            <aside aria-label="专题作品" className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-6 lg:px-8">
              <a
                href="/yingce/"
                className="group relative isolate grid min-h-50 items-center overflow-hidden rounded-2xl border border-sky-200/25 bg-[#101d2b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 sm:min-h-52 sm:grid-cols-[1.1fr_1fr]"
              >
                <div className="relative z-10 p-6 sm:p-8 lg:pl-10">
                  <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">赢策 · 电商增长工作台</h2>
                  <p className="mt-2 max-w-72 text-sm leading-relaxed text-slate-300 sm:max-w-none">
                    看真实工作台界面，以及素材分析、制作、投放和直播的交付样本。
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-100">
                    查看赢策 <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="relative hidden h-full min-h-52 sm:block" aria-hidden="true">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(85,163,193,.28),transparent_65%)]" />
                  <img
                    className="absolute left-[48%] top-[60%] h-64 max-w-none -translate-x-1/2 -translate-y-1/2 object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                    src="/yingce/media/pyramid-blender.webp"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </a>
            </aside>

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

            <GamesSection />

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
