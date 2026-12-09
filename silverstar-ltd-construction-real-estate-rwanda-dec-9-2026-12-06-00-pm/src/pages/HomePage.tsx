import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useSiteData } from '../context/SiteDataContext';
import { ResilientImage } from '../components/ResilientImage';
import { InstagramFeedSection } from '../components/InstagramFeedSection';
import {
  ARCHITECTURAL_EASE,
  ParallaxFrame,
  Reveal,
} from '../components/MotionPrimitives';
import { GENERATED_IMAGES } from '../data/seedData';
import type { ProjectCategory } from '../types/cms';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { publicSite } = useSiteData();
  const { home, company, projects, services, instagramFeed } = publicSite;

  const publishedProjects = projects.filter((p) => p.published);
  const publishedServices = services.filter((s) => s.published);

  const projectCategoryCards: {
    category: ProjectCategory;
    displayTitle: string;
    slug: string;
    description: string;
    fallbackImage: string;
  }[] = [
    {
      category: 'Ongoing',
      displayTitle: 'Ongoing Project',
      slug: 'ongoing',
      description:
        'Structural builds and hillside developments currently under active site execution across Kigali.',
      fallbackImage: GENERATED_IMAGES.nyarutarama,
    },
    {
      category: 'Completed',
      displayTitle: 'Completed Project',
      slug: 'completed',
      description:
        'Commissioned corporate towers, commercial plazas, and residential estates handed over on schedule.',
      fallbackImage: GENERATED_IMAGES.kiyovuCommercial,
    },
    {
      category: 'Real Estate',
      displayTitle: 'Real Estate',
      slug: 'real-estate',
      description:
        'Prime residential and mixed-use developments curated for investors and urban homeowners.',
      fallbackImage: GENERATED_IMAGES.heroKigali,
    },
  ];

  const heroSlides =
    home.heroSlides && home.heroSlides.length > 0
      ? home.heroSlides
      : [
          {
            id: 'hero-fallback',
            imageUrl: home.heroImageUrl,
            title: 'Kigali Urban Architecture',
            caption: '',
          },
        ];

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);

  const safeSlideIndex = activeSlideIndex >= heroSlides.length ? 0 : activeSlideIndex;

  useEffect(() => {
    if (heroSlides.length <= 1 || isSlideshowPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, isSlideshowPaused]);

  const handlePrevSlide = () => {
    setActiveSlideIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleNextSlide = () => {
    setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
  };

  return (
    <div>
      {/* 1. Architectural Charcoal & Brushed Silver Hero Section */}
      {home.showHeroSection && (
        <section className="relative bg-architectural-dark text-white overflow-hidden">
          <div className="absolute inset-0 bg-architectural-grid opacity-55 pointer-events-none" />
          <div className="max-w-[1340px] mx-auto px-4 sm:px-8 py-14 lg:py-20 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 xl:gap-20 items-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: ARCHITECTURAL_EASE }}
                className="lg:col-span-5 flex flex-col justify-center space-y-6"
              >
                <p className="text-xs sm:text-sm font-medium text-[#C8CFD9] tracking-wide">
                  {company.headquarters} · {company.tagline}
                </p>
                <h1
                  className="font-display font-semibold tracking-tight text-white leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.2rem, 3.7vw, 3.4rem)',
                    textWrap: 'balance',
                  }}
                >
                  {home.heroTitle}
                </h1>
                <p className="text-base sm:text-lg text-[#A8B1BF] leading-relaxed max-w-lg">
                  {home.heroSubtitle}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate(home.heroCtaTarget || '/projects')}
                    className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded silver-metallic-btn font-semibold text-sm whitespace-nowrap"
                  >
                    <span>{home.heroCtaLabel}</span>
                    <ArrowRight className="w-4 h-4 text-[#13161C] transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.1, ease: ARCHITECTURAL_EASE }}
                className="lg:col-span-7 lg:pl-2 xl:pl-4"
              >
                <ParallaxFrame offset={18}>
                  <div
                    className="rounded-lg overflow-hidden border border-[#C8CFD9]/25 ring-1 ring-white/10 bg-[#0C0E12] flex flex-col shadow-[0_28px_72px_rgba(0,0,0,0.56)]"
                    onMouseEnter={() => setIsSlideshowPaused(true)}
                    onMouseLeave={() => setIsSlideshowPaused(false)}
                  >
                    {/* Proportional Slide Frame: shows entire image without zooming or cropping */}
                    <div className="relative aspect-[16/10] w-full bg-[#0C0E12] overflow-hidden">
                      {heroSlides.map((slide, idx) => (
                        <div
                          key={slide.id}
                          aria-hidden={idx !== safeSlideIndex}
                          className={`absolute inset-0 flex items-center justify-center p-1 sm:p-2 transition-opacity duration-700 ease-in-out ${
                            idx === safeSlideIndex
                              ? 'opacity-100 pointer-events-auto z-10'
                              : 'opacity-0 pointer-events-none z-0'
                          }`}
                        >
                          <ResilientImage
                            src={slide.imageUrl}
                            alt={slide.title || `${company.name} architectural showcase ${idx + 1}`}
                            className="w-full h-full object-contain"
                            fallbackTitle={slide.title || company.name}
                          />
                        </div>
                      ))}

                      {heroSlides.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={handlePrevSlide}
                            aria-label="Previous hero slide"
                            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-[#13161C]/85 border border-white/20 text-white hover:bg-white hover:text-[#13161C] hover:border-white transition-colors backdrop-blur-md"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={handleNextSlide}
                            aria-label="Next hero slide"
                            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-[#13161C]/85 border border-white/20 text-white hover:bg-white hover:text-[#13161C] hover:border-white transition-colors backdrop-blur-md"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>

                    {/* Chrome Slide Indicator Bar (shown only when multiple slides exist, without caption/coordinates) */}
                    {heroSlides.length > 1 && (
                      <div className="px-4 sm:px-5 py-2.5 bg-[#11141A] border-t border-white/10 flex items-center justify-end gap-2 text-xs">
                        <div
                          className="flex items-center gap-1.5"
                          role="tablist"
                          aria-label="Hero slideshow indicators"
                        >
                          {heroSlides.map((slide, idx) => (
                            <button
                              key={slide.id}
                              type="button"
                              role="tab"
                              aria-selected={idx === safeSlideIndex}
                              aria-label={`View slide ${idx + 1}${slide.title ? `: ${slide.title}` : ''}`}
                              onClick={() => setActiveSlideIndex(idx)}
                              className={`h-1.5 rounded-full transition-all duration-300 ${
                                idx === safeSlideIndex
                                  ? 'w-6 bg-[#E4E8EE]'
                                  : 'w-2 bg-white/30 hover:bg-white/60'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[11px] text-[#C8CFD9] tabular-nums ml-1">
                          {String(safeSlideIndex + 1).padStart(2, '0')}/
                          {String(heroSlides.length).padStart(2, '0')}
                        </span>
                      </div>
                    )}
                  </div>
                </ParallaxFrame>
              </motion.div>
            </div>
          </div>
          <div className="h-[1px] w-full chrome-hairline" />
        </section>
      )}

      {/* 2. Company Introduction + Adjacent Architectural Metrics Strip */}
      {home.showIntroSection && (
        <section className="py-18 lg:py-24 bg-white border-b border-[#DCE0E7]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-14">
            <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="hidden md:block lg:col-span-5">
                <h2
                  className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#13161C]"
                  style={{ textWrap: 'balance' }}
                >
                  {home.introHeading}
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-5">
                <p className="hidden md:block text-base text-[#4A5260] leading-relaxed max-w-2xl">
                  {home.introBody}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#13161C] hover:text-[#4A5260] transition-colors"
                >
                  <span>Read our company story</span>
                  <ChevronRight className="w-4 h-4 text-[#5E6775] transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </Reveal>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pt-10 border-t border-[#DCE0E7]">
              {home.stats.map((stat, idx) => {
                const hideOnMobile =
                  stat.id === 'st-2' ||
                  stat.id === 'st-4' ||
                  stat.value.includes('142,000') ||
                  stat.label === 'Built & Under Delivery' ||
                  stat.value.includes('99.4%') ||
                  stat.label === 'Milestone Adherence';

                return (
                  <Reveal
                    key={stat.id}
                    delay={idx * 0.06}
                    className={`${hideOnMobile ? 'hidden md:block ' : ''}space-y-1.5`}
                  >
                    <div className="font-display text-2xl sm:text-3xl font-semibold text-[#13161C] tabular-nums tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-sm font-medium text-[#2A303C]">{stat.label}</div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. Selected Developments — 3 Category Portfolio Cards */}
      {home.showFeaturedProjects && (
        <section className="py-18 lg:py-24 bg-[#F5F6F8]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-12">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#13161C]">
                  {home.featuredProjectsHeading}
                </h2>
                <p className="text-sm sm:text-base text-[#4A5260]">
                  {home.featuredProjectsSubheading}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/projects')}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#13161C] hover:text-[#4A5260] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View all developments</span>
                <ArrowRight className="w-4 h-4 text-[#5E6775] transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {projectCategoryCards.map((card, idx) => {
                const matching = publishedProjects.filter((p) => p.category === card.category);
                const representativeImage = matching[0]?.coverImageUrl || card.fallbackImage;

                return (
                  <Reveal key={card.category} delay={idx * 0.08}>
                    <article
                      onClick={() => onNavigate(`/projects?category=${card.slug}`)}
                      className="group cursor-pointer bg-white rounded-lg border border-[#DCE0E7] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#8E97A6] hover:shadow-[0_18px_38px_rgba(19,22,28,0.08)] flex flex-col h-full"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#13161C] relative">
                        <ResilientImage
                          src={representativeImage}
                          alt={`${card.displayTitle} developments by Silverstar Ltd`}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          fallbackTitle={card.displayTitle}
                        />
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                        <div className="space-y-2">
                          <h3 className="font-display text-xl font-semibold text-[#13161C] group-hover:text-[#39414E] transition-colors">
                            {card.displayTitle}
                          </h3>
                          <p className="hidden md:block text-sm text-[#4A5260] leading-relaxed">
                            {card.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-between text-xs font-semibold text-[#13161C] group-hover:text-[#4A5260] transition-colors">
                          <span>Browse {card.displayTitle}</span>
                          <ArrowRight className="w-4 h-4 text-[#5E6775] transition-transform duration-200 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Our Service (Titles Only under Section Heading & Subtitle) */}
      {home.showServicesSection && (
        <section className="py-18 lg:py-24 bg-white border-t border-[#DCE0E7]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-12">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#13161C]">
                  {!home.servicesHeading || home.servicesHeading === 'Integrated Capabilities'
                    ? 'Our Service'
                    : home.servicesHeading}
                </h2>
                <p className="text-sm sm:text-base text-[#4A5260]">
                  {home.servicesSubheading}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#13161C] hover:text-[#4A5260] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore all capabilities</span>
                <ArrowRight className="w-4 h-4 text-[#5E6775] transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </Reveal>

            <div className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              {publishedServices.map((srv, idx) => (
                <Reveal
                  key={srv.id}
                  delay={idx * 0.05}
                  className="pt-5 border-t border-[#DCE0E7] group"
                >
                  <h3 className="font-display text-xl font-semibold text-[#13161C] transition-colors group-hover:text-[#4A5260]">
                    {srv.title}
                  </h3>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Instagram Feed */}
      <InstagramFeedSection feed={instagramFeed} />
    </div>
  );
};
