import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Project, ProjectLinkItem } from '../data/site';
import { getProjectLinks } from '../data/site';
import { cn } from '../lib/utils';
import type { SakugaTabsChangeDetail, SakugaTabsElement } from '../types/sakuga';
import './ProjectsList.css';

interface ProjectsListProps {
  projects: Project[];
}

type ProjectFilter = 'all' | 'featured' | '2026' | '2025';

const FILTERS: ProjectFilter[] = ['all', 'featured', '2026', '2025'];
const DEFAULT_FILTER: ProjectFilter = 'featured';
const FILTER_STORAGE_KEY = 'ruxir-ig:project-filter';

function isProjectFilter(value: string | undefined): value is ProjectFilter {
  return value === 'all' || value === 'featured' || value === '2026' || value === '2025';
}

function readStoredFilter(): ProjectFilter {
  try {
    const stored = window.localStorage.getItem(FILTER_STORAGE_KEY) ?? undefined;
    return isProjectFilter(stored) ? stored : DEFAULT_FILTER;
  } catch {
    return DEFAULT_FILTER;
  }
}

function rememberFilter(filter: ProjectFilter) {
  try {
    window.localStorage.setItem(FILTER_STORAGE_KEY, filter);
  } catch {
    // Private mode or a full quota — the filter still works for this visit.
  }
}

interface PopoverState {
  projectId: string;
  x: number;
  y: number;
}

function formatSegmentLabel(link: ProjectLinkItem): string {
  const type = link.type;
  if (type === 'live') return 'Live';
  if (type === 'pypi') return 'PyPi';
  if (type === 'github') return 'source';
  if (type === 'docs') return 'docs';

  const lower = link.label.toLowerCase();
  if (lower.includes('live') || lower.includes('app') || lower.includes('demo')) return 'Live';
  if (lower.includes('pypi') || lower.includes('pip')) return 'PyPi';
  if (lower.includes('git') || lower.includes('source') || lower.includes('repo')) return 'source';
  if (lower.includes('doc')) return 'docs';
  return link.label.toLowerCase();
}

function sortProjectLinks(links: ProjectLinkItem[]): ProjectLinkItem[] {
  // Sort so secondary destinations (Live, PyPi, docs) are on the left, and source is on the right: [ Live | source ] or [ PyPi | source ]
  return [...links].sort((a, b) => {
    const aIsSource = a.type === 'github' || a.label.toLowerCase().includes('git') || a.label.toLowerCase().includes('source');
    const bIsSource = b.type === 'github' || b.label.toLowerCase().includes('git') || b.label.toLowerCase().includes('source');
    if (aIsSource && !bIsSource) return 1;
    if (!aIsSource && bIsSource) return -1;
    return 0;
  });
}

export function ProjectsList({ projects }: ProjectsListProps) {
  const [filter, setFilter] = useState<ProjectFilter>(DEFAULT_FILTER);
  const [popover, setPopover] = useState<PopoverState | null>(null);
  const tabsRef = useRef<SakugaTabsElement | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;

    // The element upgrades before this island hydrates, so a click can land
    // first. Honour that; otherwise restore the last filter this browser used.
    const live = isProjectFilter(el.value) ? el.value : undefined;
    const initial = live && live !== DEFAULT_FILTER ? live : readStoredFilter();
    setFilter(initial);
    if (live !== initial) el.selected = FILTERS.indexOf(initial);
    rememberFilter(initial);

    const handleTabChange = (event: Event) => {
      const detail = (event as CustomEvent<SakugaTabsChangeDetail>).detail;
      const next = detail?.value ?? el.value;
      if (isProjectFilter(next)) {
        setFilter(next);
        rememberFilter(next);
        setPopover(null);
      }
    };

    el.addEventListener('change', handleTabChange);
    return () => el.removeEventListener('change', handleTabChange);
  }, []);

  const filteredProjects = useMemo(() => {
    if (filter === 'featured') return projects.filter((p) => p.featured);
    if (filter === '2026' || filter === '2025') return projects.filter((p) => p.year === filter);
    return projects;
  }, [projects, filter]);

  // Close floating popover on click outside, scroll, resize, or Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      const target = event.target as HTMLElement | null;
      // A row's own click handler owns toggling; closing here would erase the
      // open state before it can see which project was active.
      if (!target?.closest('.floating-segmented-pill') && !target?.closest('.work-item')) {
        setPopover(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setPopover(null);
      }
    }

    function handleScrollOrResize() {
      setPopover(null);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, []);

  const handleRowClick = useCallback((project: Project, e: React.MouseEvent<HTMLElement>) => {
    const links = getProjectLinks(project);
    if (links.length <= 1) {
      // Single source link: open directly
      const targetUrl = links[0]?.url || project.href;
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }
      return;
    }

    // Multi-destination link: anchor the pill to the row, not the cursor, so
    // clicking the trigger again can still close it.
    e.preventDefault();
    e.stopPropagation();

    const rect = e.currentTarget.getBoundingClientRect();
    setPopover((prev) =>
      prev?.projectId === project.id
        ? null
        : { projectId: project.id, x: rect.left + rect.width / 2, y: rect.top },
    );
  }, []);

  const handleRowKeyDown = useCallback((project: Project, e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const links = getProjectLinks(project);
      if (links.length <= 1) {
        const targetUrl = links[0]?.url || project.href;
        if (targetUrl) {
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
        }
        return;
      }

      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      setPopover((prev) =>
        prev?.projectId === project.id
          ? null
          : { projectId: project.id, x: rect.left + rect.width / 2, y: rect.top },
      );
    }
  }, []);

  const activeProject = popover ? filteredProjects.find((p) => p.id === popover.projectId) : null;
  const activeLinks = activeProject ? sortProjectLinks(getProjectLinks(activeProject)) : [];

  return (
    <div className="work-panel">
      <div className="work-controls">
        <sakuga-tabs ref={tabsRef} label="Filter projects" selected={String(FILTERS.indexOf(DEFAULT_FILTER))}>
          <option value="all">All</option>
          <option value="featured">Featured</option>
          <option value="2026">2026</option>
          <option value="2025">2025</option>
        </sakuga-tabs>
        <span className="work-count" aria-live="polite">
          {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
        </span>
      </div>

      <div className="work-list" id="project-list" role="tabpanel" aria-label="Projects">
        {filteredProjects.map((project) => {
        const links = getProjectLinks(project);
        const hasMultiple = links.length > 1;
        const isActive = popover?.projectId === project.id;
        const singleUrl = !hasMultiple ? (links[0]?.url ?? project.href) : undefined;

        return (
          <div
            key={project.id}
            className={cn(
              'work-item-wrapper',
              isActive && 'is-active'
            )}
            data-shader={project.shader}
          >
            {hasMultiple ? (
              <div
                className="work-item work-item--interactive pressable"
                onClick={(e) => handleRowClick(project, e)}
                onKeyDown={(e) => handleRowKeyDown(project, e)}
                tabIndex={0}
                role="button"
                aria-haspopup="true"
                aria-expanded={isActive}
                aria-controls={isActive ? 'project-links' : undefined}
                aria-label={`Open choices for ${project.title}: ${project.subtitle}`}
                data-shader={project.shader}
              >
                <span className="work-item__title">{project.title}</span>
                <span className="work-item__desc">{project.subtitle}</span>
              </div>
            ) : (
              <a
                className="work-item pressable"
                href={singleUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-shader={project.shader}
              >
                <span className="work-item__title">{project.title}</span>
                <span className="work-item__desc">{project.subtitle}</span>
              </a>
            )}
          </div>
        );
      })}

      {/* Floating popup anchored just above its project row */}
      <AnimatePresence>
        {popover && activeProject && (
          <motion.div
            key={popover.projectId}
            className="floating-segmented-pill"
            style={{
              left: Math.max(90, Math.min(typeof window !== 'undefined' ? window.innerWidth - 90 : 300, popover.x)),
              // Sit fully above the row so the trigger stays clickable.
              top: Math.max(8, popover.y - 48),
            }}
            id="project-links"
            role="group"
            aria-label={`Links for ${activeProject.title}`}
            initial={{ opacity: 0, scale: 0.88, x: '-50%' }}
            animate={{ opacity: 1, scale: 1, x: '-50%' }}
            exit={{ opacity: 0, scale: 0.92, x: '-50%' }}
            transition={{ duration: reduceMotion ? 0 : 0.16, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-shader={activeProject.shader}
          >
            <div className="segmented-pill" data-shader={activeProject.shader}>
              {activeLinks.map((link, idx) => (
                <div key={link.url} className="segmented-pill__segment">
                  {idx > 0 && (
                    <span className="segmented-pill__divider" aria-hidden="true" />
                  )}
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="segmented-pill__link"
                    data-shader={activeProject.shader}
                    onClick={() => setPopover(null)}
                  >
                    {formatSegmentLabel(link)}
                  </a>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
