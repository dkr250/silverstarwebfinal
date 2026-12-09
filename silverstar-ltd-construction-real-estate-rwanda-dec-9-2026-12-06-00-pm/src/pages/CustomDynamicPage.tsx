import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { ResilientImage } from '../components/ResilientImage';
import { ImageReveal, Reveal } from '../components/MotionPrimitives';

interface CustomDynamicPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const CustomDynamicPage: React.FC<CustomDynamicPageProps> = ({ slug, onNavigate }) => {
  const { publicSite } = useSiteData();
  const page = publicSite.pages.find((p) => p.slug === slug && p.published);

  if (!page) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-24 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-[#13161C]">Page Not Found</h1>
        <p className="text-sm text-[#4A5260]">
          This custom page is either unpublished or does not exist.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded charcoal-metallic-btn text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="relative bg-architectural-dark text-white py-16 lg:py-22 overflow-hidden">
        <div className="absolute inset-0 bg-architectural-grid opacity-45 pointer-events-none" />
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-3 relative z-10">
          <h1
            className="font-display font-semibold tracking-tight text-white max-w-3xl"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
          >
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-base sm:text-lg text-[#9CA5B4] max-w-2xl">{page.subtitle}</p>
          )}
        </div>
        <div className="h-[1px] w-full chrome-hairline absolute bottom-0 left-0" />
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16 space-y-16">
        {page.blocks.map((block) => {
          if (block.type === 'hero') {
            return (
              <Reveal
                key={block.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#F5F6F8] p-8 sm:p-10 rounded-lg border border-[#DCE0E7]"
              >
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#13161C]">
                    {block.heading}
                  </h2>
                  <p className="text-base text-[#4A5260] leading-relaxed">{block.body}</p>
                  {block.ctaLabel && (
                    <button
                      type="button"
                      onClick={() => onNavigate(block.ctaTarget || '/contact')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded charcoal-metallic-btn text-sm font-medium"
                    >
                      {block.ctaLabel}
                      <ArrowRight className="w-4 h-4 text-[#C8CFD9]" />
                    </button>
                  )}
                </div>
                {block.imageUrl && (
                  <div className="lg:col-span-5 aspect-[4/3] rounded overflow-hidden border border-[#DCE0E7]">
                    <ResilientImage src={block.imageUrl} alt={block.heading} />
                  </div>
                )}
              </Reveal>
            );
          }

          if (block.type === 'two-column') {
            return (
              <section
                key={block.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
              >
                {block.imageUrl && (
                  <ImageReveal className="lg:col-span-6 aspect-[4/3] rounded-lg overflow-hidden border border-[#DCE0E7]">
                    <ResilientImage src={block.imageUrl} alt={block.heading} />
                  </ImageReveal>
                )}
                <Reveal
                  delay={0.08}
                  className={block.imageUrl ? 'lg:col-span-6 space-y-3' : 'lg:col-span-12 space-y-3'}
                >
                  <h2 className="font-display text-2xl font-semibold text-[#13161C]">
                    {block.heading}
                  </h2>
                  <p className="text-base text-[#4A5260] leading-relaxed whitespace-pre-line">
                    {block.body}
                  </p>
                </Reveal>
              </section>
            );
          }

          if (block.type === 'image-banner') {
            return (
              <Reveal key={block.id} className="space-y-4">
                {block.imageUrl && (
                  <div className="aspect-[16/7] rounded-lg overflow-hidden border border-[#DCE0E7]">
                    <ResilientImage src={block.imageUrl} alt={block.heading} />
                  </div>
                )}
                <h2 className="font-display text-xl font-semibold text-[#13161C]">
                  {block.heading}
                </h2>
                <p className="text-sm sm:text-base text-[#4A5260] max-w-3xl">{block.body}</p>
              </Reveal>
            );
          }

          if (block.type === 'cta') {
            return (
              <Reveal
                key={block.id}
                className="bg-architectural-dark text-white rounded-lg p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-white/10"
              >
                <div className="space-y-2 max-w-xl">
                  <h2 className="font-display text-2xl font-semibold">{block.heading}</h2>
                  <p className="text-sm text-[#9CA5B4]">{block.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(block.ctaTarget || '/contact')}
                  className="px-6 py-3 rounded silver-metallic-btn text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  {block.ctaLabel || 'Get in Touch'}
                </button>
              </Reveal>
            );
          }

          return (
            <Reveal key={block.id} className="max-w-3xl space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#13161C]">
                {block.heading}
              </h2>
              <p className="text-base text-[#4A5260] leading-relaxed whitespace-pre-line">
                {block.body}
              </p>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
};
