import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSiteData } from '../context/SiteDataContext';
import { ResilientImage } from '../components/ResilientImage';
import { ARCHITECTURAL_EASE, Reveal } from '../components/MotionPrimitives';
import type { ProjectCategory, ProjectStatus } from '../types/cms';

interface ProjectsPageProps {
  initialCategoryParam?: string;
  onNavigate: (path: string) => void;
}

function parseCategoryParam(param?: string): 'All' | ProjectCategory {
  if (!param) return 'All';
  const normalized = param.trim().toLowerCase();
  if (normalized === 'ongoing') return 'Ongoing';
  if (normalized === 'completed') return 'Completed';
  if (normalized === 'real-estate' || normalized === 'real estate' || normalized === 'realestate') {
    return 'Real Estate';
  }
  return 'All';
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  initialCategoryParam,
  onNavigate,
}) => {
  const { publicSite } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>(() =>
    parseCategoryParam(initialCategoryParam),
  );
  const [selectedStatus, setSelectedStatus] = useState<'All' | ProjectStatus>('All');

  useEffect(() => {
    setSelectedCategory(parseCategoryParam(initialCategoryParam));
  }, [initialCategoryParam]);

  const publishedProjects = useMemo(
    () => publicSite.projects.filter((p) => p.published),
    [publicSite.projects],
  );

  const filteredProjects = useMemo(() => {
    return publishedProjects.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const statusMatch = selectedStatus === 'All' || p.status === selectedStatus;
      return catMatch && statusMatch;
    });
  }, [publishedProjects, selectedCategory, selectedStatus]);

  const categories: ('All' | ProjectCategory)[] = [
    'All',
    'Ongoing',
    'Completed',
    'Real Estate',
  ];
  const statuses: ('All' | ProjectStatus)[] = [
    'All',
    'Completed',
    'Under Construction',
    'Upcoming',
  ];

  const handleSelectCategory = (cat: 'All' | ProjectCategory) => {
    setSelectedCategory(cat);
    const slugMap: Record<ProjectCategory, string> = {
      Ongoing: 'ongoing',
      Completed: 'completed',
      'Real Estate': 'real-estate',
    };
    const targetHash = cat === 'All' ? '#/projects' : `#/projects?category=${slugMap[cat]}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  };

  return (
    <div className="bg-white">
      <section className="relative bg-architectural-dark text-white py-16 lg:py-22 overflow-hidden">
        <div className="absolute inset-0 bg-architectural-grid opacity-45 pointer-events-none" />
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-4 relative z-10">
          <p className="text-sm font-medium text-[#C8CFD9]">Portfolio</p>
          <h1
            className="font-display font-semibold tracking-tight text-white max-w-3xl leading-[1.12]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', textWrap: 'balance' }}
          >
            Architectural Developments Across Kigali & Rwanda.
          </h1>
          <p className="text-base sm:text-lg text-[#9CA5B4] max-w-2xl leading-relaxed">
            Explore ongoing construction, completed landmarks, and curated real estate properties
            engineered by Silverstar Ltd.
          </p>
        </div>
        <div className="h-[1px] w-full chrome-hairline absolute bottom-0 left-0" />
      </section>

      <section className="py-12 lg:py-18">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10">
          {/* Interactive Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DCE0E7]">
            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F5F8] border border-[#DCE0E7] rounded-lg"
              role="group"
              aria-label="Filter projects by category"
            >
              {categories.map((cat) => {
                const count =
                  cat === 'All'
                    ? publishedProjects.length
                    : publishedProjects.filter((p) => p.category === cat).length;
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectCategory(cat)}
                    className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                      active ? 'text-white font-semibold' : 'text-[#4A5260] hover:text-[#13161C]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="projects-category-pill"
                        transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
                        className="absolute inset-0 bg-[#13161C] rounded-md shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                    <span
                      className={`relative z-10 font-mono text-[11px] tabular-nums ${
                        active ? 'text-[#C8CFD9]' : 'text-[#7D8695]'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="status-filter" className="text-xs font-medium text-[#5E6775]">
                Delivery Stage
              </label>
              <select
                id="status-filter"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as 'All' | ProjectStatus)}
                className="px-3 py-2 text-xs font-medium text-[#13161C] bg-white border border-[#DCE0E7] rounded-md focus:outline-none focus:border-[#5E6775] transition-colors"
              >
                {statuses.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Stages' : st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedCategory}-${selectedStatus}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
            >
              {filteredProjects.length === 0 ? (
                <div className="py-16 text-center border border-[#DCE0E7] rounded-lg bg-[#F5F6F8] space-y-3">
                  <p className="font-display text-lg font-semibold text-[#13161C]">
                    No developments match your current filter
                  </p>
                  <p className="text-sm text-[#4A5260]">
                    Reset the category or delivery stage filters to view all Silverstar Ltd projects.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectCategory('All');
                      setSelectedStatus('All');
                    }}
                    className="px-4 py-2 text-xs font-semibold rounded charcoal-metallic-btn"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredProjects.map((project, idx) => (
                    <Reveal key={project.id} delay={idx * 0.04}>
                      <article
                        onClick={() => onNavigate(`/projects/${project.slug}`)}
                        className="group cursor-pointer bg-white rounded-lg border border-[#DCE0E7] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#8E97A6] hover:shadow-[0_18px_38px_rgba(19,22,28,0.08)] flex flex-col h-full"
                      >
                        <div className="aspect-[4/3] overflow-hidden bg-[#13161C]">
                          <ResilientImage
                            src={project.coverImageUrl}
                            alt={project.title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            fallbackTitle={project.title}
                          />
                        </div>
                        <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#646D7A]">
                              <span>{project.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{project.status}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{project.completionYear}</span>
                            </div>
                            <h2 className="font-display text-xl font-semibold text-[#13161C] group-hover:text-[#39414E] transition-colors">
                              {project.title}
                            </h2>
                            <p className="text-sm text-[#4A5260] leading-relaxed">
                              {project.summary}
                            </p>
                          </div>

                          <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 text-[#5E6775]">
                              <MapPin className="w-3.5 h-3.5 text-[#7D8695]" />
                              {project.location}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#13161C] group-hover:text-[#4A5260]">
                              View Details
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </span>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};
