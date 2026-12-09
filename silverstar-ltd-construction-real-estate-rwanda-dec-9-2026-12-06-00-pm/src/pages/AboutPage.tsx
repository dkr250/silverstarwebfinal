import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { ResilientImage } from '../components/ResilientImage';
import { ImageReveal, Reveal } from '../components/MotionPrimitives';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { publicSite } = useSiteData();
  const { company, home } = publicSite;

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="relative bg-architectural-dark text-white py-16 lg:py-22 overflow-hidden">
        <div className="absolute inset-0 bg-architectural-grid opacity-45 pointer-events-none" />
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-4 relative z-10">
          <p className="text-sm font-medium text-[#C8CFD9]">
            About {company.name} · Established {company.foundedYear}
          </p>
          <h1
            className="font-display font-semibold tracking-tight text-white max-w-3xl leading-[1.12]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', textWrap: 'balance' }}
          >
            {company.aboutHeadline}
          </h1>
          <p className="text-base sm:text-lg text-[#9CA5B4] max-w-2xl leading-relaxed">
            {company.aboutLead}
          </p>
        </div>
        <div className="h-[1px] w-full chrome-hairline absolute bottom-0 left-0" />
      </section>

      {/* Background Story + Photo */}
      <section className="py-16 lg:py-24 border-b border-[#DCE0E7]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <Reveal className="lg:col-span-6 space-y-5 flex flex-col justify-center">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#13161C] tracking-tight">
              Company Background
            </h2>
            <p className="text-base text-[#4A5260] leading-relaxed">{company.backgroundStory}</p>
            <div className="grid grid-cols-2 gap-6 pt-5 border-t border-[#DCE0E7]">
              {home.stats.slice(0, 2).map((s) => (
                <div key={s.id}>
                  <div className="font-display text-2xl font-semibold text-[#13161C] tabular-nums">
                    {s.value}
                  </div>
                  <div className="text-xs text-[#5E6775] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <ImageReveal className="lg:col-span-6">
            <div className="aspect-[16/10] lg:h-full rounded-lg overflow-hidden border border-[#DCE0E7] bg-[#13161C]">
              <ResilientImage
                src={company.aboutImageUrl}
                alt="Silverstar Ltd engineering team in Kigali"
                className="w-full h-full object-cover"
                fallbackTitle="Silverstar Engineering"
              />
            </div>
          </ImageReveal>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 lg:py-24 bg-[#F5F6F8] border-b border-[#DCE0E7]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <Reveal className="bg-white p-8 sm:p-10 rounded-lg border border-[#DCE0E7] space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#13161C] tracking-tight">
              Our Mission
            </h2>
            <p className="text-sm sm:text-base text-[#4A5260] leading-relaxed">{company.mission}</p>
          </Reveal>
          <Reveal
            delay={0.08}
            className="bg-white p-8 sm:p-10 rounded-lg border border-[#DCE0E7] space-y-3"
          >
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#13161C] tracking-tight">
              Our Vision
            </h2>
            <p className="text-sm sm:text-base text-[#4A5260] leading-relaxed">{company.vision}</p>
          </Reveal>
        </div>
      </section>

      {/* Consultation CTA */}
      <section className="py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <Reveal className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#4A5260]">
              Planning a residential, commercial, or mixed-use development in Rwanda?
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded charcoal-metallic-btn text-sm font-medium"
            >
              <span>Speak With Our Team</span>
              <ArrowRight className="w-4 h-4 text-[#C8CFD9] transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
