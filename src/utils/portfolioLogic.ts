import type {
  ProjectCategory,
  ProjectItem,
  SkillDomainId,
  SkillItem,
} from '../data/portfolioData';

export interface ProjectFilterOptions {
  category: ProjectCategory;
  searchQuery?: string;
  skillDomain?: SkillDomainId;
  projectIds?: string[] | null;
}

export function filterProjects(
  projects: ProjectItem[],
  options: ProjectFilterOptions
): ProjectItem[] {
  const query = (options.searchQuery ?? '').trim().toLowerCase();

  return projects.filter((project) => {
    if (options.projectIds && options.projectIds.length > 0) {
      if (!options.projectIds.includes(project.id)) return false;
    }

    if (options.category !== 'all' && !project.categories.includes(options.category)) {
      return false;
    }

    if (
      options.skillDomain &&
      options.skillDomain !== 'all' &&
      !project.skillDomains.includes(options.skillDomain)
    ) {
      return false;
    }

    if (query.length > 0) {
      const searchable = [
        project.title,
        project.subtitle,
        project.categoryLabel,
        project.summary,
        ...project.techStack,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });
}

export function filterSkills(skills: SkillItem[], domain: SkillDomainId): SkillItem[] {
  if (domain === 'all') return skills;
  return skills.filter((skill) => skill.domain === domain);
}

export function getAdjacentProjectId(
  projects: ProjectItem[],
  currentId: string,
  direction: 'prev' | 'next'
): string | null {
  if (projects.length === 0) return null;
  const idx = projects.findIndex((p) => p.id === currentId);
  if (idx === -1) return projects[0].id;
  const offset = direction === 'next' ? 1 : -1;
  const nextIndex = (idx + offset + projects.length) % projects.length;
  return projects[nextIndex].id;
}

export interface ContactFormInput {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};

  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = '请填写您的姓名或称呼（至少 2 个字符）。';
  }

  if (!trimmedEmail) {
    errors.email = '请填写联系邮箱，方便我及时回复您。';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = '邮箱格式似乎有误，请检查后重试。';
  }

  if (!input.projectType.trim()) {
    errors.projectType = '请选择一个合作方向。';
  }

  if (trimmedMessage.length < 10) {
    errors.message = '请简要描述项目背景、周期或预期目标（至少 10 个字）。';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
