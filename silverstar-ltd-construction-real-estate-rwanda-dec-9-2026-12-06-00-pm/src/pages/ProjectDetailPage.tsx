import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  MapPin,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSiteData } from '../context/SiteDataContext';
import { ResilientImage } from '../components/ResilientImage';
import { ARCHITECTURAL_EASE, Reveal } from '../components/MotionPrimitives';

interface ProjectDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({ slug, onNavigate }) => {
  const { publicSite } = useSiteData();
  const project = publicSite.projects.find((p) => p.slug === slug && p.published);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isCollageOpen, setIsCollageOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const collageSectionRef = useRef<HTMLElement | null>(null);

  const gallery =
    project?.galleryImages && project.galleryImages.length > 0
      ? project.galleryImages
      : project
        ? [project.coverImageUrl]
        : [];

  const safePhotoIdx =
    gallery.length > 0 ? Math.min(selectedPhotoIdx, gallery.length - 1) : 0;

  useEffect(() => {
    setSelectedPhotoIdx(0);
    setIsAutoPlaying(true);
    setIsCollageOpen(false);
    setLightboxIdx(null);
  }, [slug]);

  useEffect(() => {
    if (!isAutoPlaying || isHoverPaused || gallery.length <= 1 || lightboxIdx !== null) return;
    const timer = window.setInterval(() => {
      setSelectedPhotoIdx((prev) => (prev + 1) % gallery.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isHoverPaused, gallery.length, lightboxIdx, safePhotoIdx]);

  useEffect(() => {
    if (lightboxIdx === null || gallery.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length,
        );
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % gallery.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, gallery.length]);

  if (!project) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-24 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-[#13161C]">Project Not Found</h1>
        <p className="text-sm text-[#4A5260]">
          This development may have been unpublished or moved.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/projects')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded charcoal-metallic-btn text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </button>
      </div>
    );
  }

  const previewThumbnails = gallery.slice(0, 3);

  const handlePrevSlide = () => {
    if (gallery.length <= 1) return;
    setSelectedPhotoIdx((safePhotoIdx - 1 + gallery.length) % gallery.length);
  };

  const handleNextSlide = () => {
    if (gallery.length <= 1) return;
    setSelectedPhotoIdx((safePhotoIdx + 1) % gallery.length);
  };

  const handleToggleCollage = () => {
    const next = !isCollageOpen;
    setIsCollageOpen(next);
    if (next) {
      window.setTimeout(() => {
        collageSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  return (
    <div className="bg-white pb-24">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#DCE0E7] bg-[#F5F6F8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#4A5260] hover:text-[#13161C] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Developments
          </button>
          <div className="text-xs text-[#5E6775]">
            <span>{project.category}</span>
            <span className="mx-2">·</span>
            <span>{project.status}</span>
          </div>
        </div>
      </div>

      {/* Main Detail */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-10 lg:pt-14 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Looping Main Showcase + 3 Preview Thumbnails + View More */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className="rounded-lg overflow-hidden border border-[#DCE0E7] bg-[#0C0E12] flex flex-col shadow-[0_20px_50px_rgba(19,22,28,0.12)]"
              onMouseEnter={() => setIsHoverPaused(true)}
              onMouseLeave={() => setIsHoverPaused(false)}
            >
              {/* Automatic Looping Showcase Frame */}
              <div className="relative aspect-[16/10] w-full bg-[#0C0E12] overflow-hidden">
                {gallery.map((imgUrl, idx) => (
                  <div
                    key={`showcase-${imgUrl}-${idx}`}
                    aria-hidden={idx !== safePhotoIdx}
                    className={`absolute inset-0 flex items-center justify-center p-2 sm:p-3 transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
                      idx === safePhotoIdx
                        ? 'opacity-100 pointer-events-auto z-10'
                        : 'opacity-0 pointer-events-none z-0'
                    }`}
                  >
                    <ResilientImage
                      src={imgUrl}
                      alt={`${project.title} photograph ${idx + 1}`}
                      className="w-full h-full object-contain"
                      fallbackTitle={project.title}
                    />
                  </div>
                ))}

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Previous showcase photograph"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-[#13161C]/85 border border-white/20 text-white hover:bg-white hover:text-[#13161C] hover:border-white transition-colors backdrop-blur-md"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Next showcase photograph"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-[#13161C]/85 border border-white/20 text-white hover:bg-white hover:text-[#13161C] hover:border-white transition-colors backdrop-blur-md"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Subtle Showcase Controls: Play/Pause, Jump Indicators & Zoom */}
              <div className="px-4 py-2.5 bg-[#11141A] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-white">
                <div className="flex items-center gap-3">
                  {gallery.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setIsAutoPlaying((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                      aria-label={isAutoPlaying ? 'Pause showcase slideshow' : 'Play showcase slideshow'}
                    >
                      {isAutoPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 text-[#D7DCE4]" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 text-[#D7DCE4]" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  )}
                  <span className="font-mono text-[11px] text-[#C8CFD9] tabular-nums">
                    {String(safePhotoIdx + 1).padStart(2, '0')} /{' '}
                    {String(gallery.length).padStart(2, '0')}
                  </span>
                </div>

                {gallery.length > 1 && (
                  <div
                    className="flex items-center gap-1.5 flex-wrap"
                    role="tablist"
                    aria-label="Project showcase slide indicators"
                  >
                    {gallery.map((_, idx) => (
                      <button
                        key={`indicator-${idx}`}
                        type="button"
                        role="tab"
                        aria-selected={idx === safePhotoIdx}
                        aria-label={`Jump to photograph ${idx + 1}`}
                        onClick={() => setSelectedPhotoIdx(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === safePhotoIdx
                            ? 'w-6 bg-[#E4E8EE]'
                            : 'w-2 bg-white/30 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxIdx(safePhotoIdx)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/10 hover:bg-white hover:text-[#13161C] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                  aria-label="Open full-size image view"
                >
                  <Expand className="w-3.5 h-3.5" />
                  <span>Zoom</span>
                </button>
              </div>
            </div>

            {/* 3 Preview Thumbnails + View More Button */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-stretch">
              {previewThumbnails.map((imgUrl, idx) => (
                <button
                  key={`preview-thumb-${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedPhotoIdx(idx)}
                  className={`aspect-[4/3] rounded overflow-hidden border-2 bg-[#0C0E12] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E6775] ${
                    idx === safePhotoIdx
                      ? 'border-[#13161C] ring-1 ring-[#8E97A6]'
                      : 'border-[#DCE0E7] opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`Jump to preview photo ${idx + 1}`}
                >
                  <ResilientImage
                    src={imgUrl}
                    alt={`${project.title} preview thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}

              <button
                type="button"
                onClick={handleToggleCollage}
                className={`aspect-[4/3] rounded border flex flex-col items-center justify-center gap-1.5 px-3 py-2 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E6775] ${
                  isCollageOpen
                    ? 'bg-[#13161C] border-[#13161C] text-white'
                    : 'bg-[#F5F6F8] border-[#DCE0E7] text-[#13161C] hover:border-[#8E97A6] hover:bg-white'
                }`}
                aria-expanded={isCollageOpen}
              >
                <Images
                  className={`w-4 h-4 ${isCollageOpen ? 'text-[#D7DCE4]' : 'text-[#5E6775]'}`}
                />
                <span className="text-xs font-semibold whitespace-nowrap">
                  {isCollageOpen ? 'Hide Gallery' : 'View More'}
                </span>
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    isCollageOpen ? 'text-[#C8CFD9]' : 'text-[#646D7A]'
                  }`}
                >
                  {gallery.length} {gallery.length === 1 ? 'photo' : 'photos'}
                </span>
              </button>
            </div>
          </div>

          {/* Project Narrative & Specifications */}
          <Reveal delay={0.08} className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6775]">
                <MapPin className="w-3.5 h-3.5" />
                {project.location}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#13161C] tracking-tight leading-[1.12]">
                {project.title}
              </h1>
              <p className="text-base text-[#4A5260] leading-relaxed">{project.description}</p>
            </div>

            <div className="border-t border-b border-[#DCE0E7] divide-y divide-[#DCE0E7] text-sm">
              <div className="py-3.5 flex justify-between gap-4">
                <span className="text-[#646D7A]">Category</span>
                <span className="font-medium text-[#13161C]">{project.category}</span>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <span className="text-[#646D7A]">Current Status</span>
                <span className="font-medium text-[#13161C]">{project.status}</span>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <span className="text-[#646D7A]">Gross Floor Area</span>
                <span className="font-mono tabular-nums font-medium text-[#13161C]">
                  {project.areaSqm}
                </span>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <span className="text-[#646D7A]">Scale & Units</span>
                <span className="font-medium text-[#13161C] text-right">
                  {project.unitsOrScale}
                </span>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <span className="text-[#646D7A]">Target Completion</span>
                <span className="font-mono tabular-nums font-medium text-[#13161C]">
                  {project.completionYear}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded charcoal-metallic-btn text-sm font-medium"
              >
                <span>Request Brochure & Pricing</span>
                <ArrowRight className="w-4 h-4 text-[#C8CFD9] transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </Reveal>
        </div>

        {/* Expandable Responsive Architectural Collage Gallery */}
        <AnimatePresence>
          {isCollageOpen && (
            <motion.section
              ref={collageSectionRef}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
              className="pt-12 border-t border-[#DCE0E7] space-y-6"
              aria-label={`${project.title} full photo collage`}
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#5E6775]">Project Collage Gallery</p>
                  <h2 className="font-display text-2xl font-semibold text-[#13161C]">
                    {project.title} — All Photographs ({gallery.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCollageOpen(false)}
                  className="text-xs font-semibold text-[#4A5260] hover:text-[#13161C] transition-colors"
                >
                  Collapse Gallery
                </button>
              </div>

              <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`collage-${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative block w-full break-inside-avoid rounded-lg overflow-hidden border border-[#DCE0E7] bg-[#F4F5F8] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E6775]"
                    aria-label={`Open ${project.title} photo ${idx + 1} in lightbox`}
                  >
                    <ResilientImage
                      src={imgUrl}
                      alt={`${project.title} gallery photo ${idx + 1}`}
                      className="w-full h-auto block transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                      fallbackTitle={project.title}
                    />
                    <div className="absolute inset-0 bg-[#0C0E12]/0 group-hover:bg-[#0C0E12]/35 transition-colors flex items-end justify-between p-3 opacity-0 group-hover:opacity-100">
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#13161C]/85 text-[#E4E8EE]">
                        Photo {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white text-[#13161C] text-[11px] font-semibold">
                        <Expand className="w-3 h-3 text-[#5E6775]" />
                        Zoom
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && gallery[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#0C0E12]/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} image lightbox`}
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="flex items-center justify-between text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-xs sm:text-sm font-medium">
                <span className="text-[#C8CFD9] font-mono mr-2">
                  {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                  {String(gallery.length).padStart(2, '0')}
                </span>
                {project.title}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className="relative flex-1 flex items-center justify-center my-4 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length)
                  }
                  className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-[#13161C]/85 border border-white/20 text-white hover:bg-white hover:text-[#13161C] transition-colors"
                  aria-label="Previous photograph"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <motion.img
                key={gallery[lightboxIdx]}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                src={gallery[lightboxIdx]}
                alt={`${project.title} enlarged photograph ${lightboxIdx + 1}`}
                className="max-w-full max-h-[82vh] w-auto h-auto object-contain rounded"
              />

              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % gallery.length)}
                  className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-[#13161C]/85 border border-white/20 text-white hover:bg-white hover:text-[#13161C] transition-colors"
                  aria-label="Next photograph"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="text-center text-[11px] text-[#8E97A6]">
              Use arrow keys to navigate or press Esc to close
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
