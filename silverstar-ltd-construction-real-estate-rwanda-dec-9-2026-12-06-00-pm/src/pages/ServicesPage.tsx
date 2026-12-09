import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { ResilientImage } from '../components/ResilientImage';
import { ImageReveal, Reveal } from '../components/MotionPrimitives';

interface ServicesPageProps {
  onNavigate: (path: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  const { publicSite } = useSiteData();
  const publishedServices = publicSite.services.filter((s) => s.published);

  return (
    <div className="bg-white">
      <section className="relative bg-architectural-dark text-white py-16 lg:py-22 overflow-hidden">
        <div className="absolute inset-0 bg-architectural-grid opacity-45 pointer-events-none" />
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-4 relative z-10">
          <p className="text-sm font-medium text-[#C8CFD9]">Expertise & Services</p>
          <h1
            className="font-display font-semibold tracking-tight text-white max-w-3xl leading-[1.12]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', textWrap: 'balance' }}
          >
            End-to-End Construction, Development & Property Stewardship.
          </h1>
          <p className="text-base sm:text-lg text-[#9CA5B4] max-w-2xl leading-relaxed">
            From structural concrete engineering to post-handover estate management, Silverstar Ltd
            provides single-source accountability for private and institutional projects in Rwanda.
          </p>
        </div>
        <div className="h-[1px] w-full chrome-hairline absolute bottom-0 left-0" />
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-20">
          {publishedServices.map((srv, index) => {
            const isEven = index % 2 === 1;
            return (
              <article
                key={srv.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch pb-18 border-b border-[#DCE0E7] last:border-b-0 last:pb-0"
              >
                <ImageReveal
                  className={`lg:col-span-6 ${isEven ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <div className="aspect-[4/3] lg:h-full rounded-lg overflow-hidden border border-[#DCE0E7] bg-[#F4F5F8] group">
                    <ResilientImage
                      src={srv.imageUrl}
                      alt={srv.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      fallbackTitle={srv.title}
                    />
                  </div>
                </ImageReveal>

                <Reveal
                  delay={0.08}
                  className={`lg:col-span-6 flex flex-col justify-center space-y-5 ${
                    isEven ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#13161C] tracking-tight">
                    {srv.title}
                  </h2>
                  <p className="text-base text-[#4A5260] leading-relaxed">{srv.fullDescription}</p>

                  {srv.deliverables.some((d) => d.trim().length > 0) && (
                    <div className="pt-2 space-y-2.5">
                      <h3 className="text-sm font-semibold text-[#13161C]">
                        Key Deliverables
                      </h3>
                      <ul className="space-y-2">
                        {srv.deliverables
                          .filter((item) => item.trim().length > 0)
                          .map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm text-[#2A303C]"
                            >
                              <Check className="w-4 h-4 text-[#5E6775] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('/contact')}
                      className="group inline-flex items-center gap-2 text-sm font-semibold text-[#13161C] hover:text-[#4A5260] transition-colors"
                    >
                      <span>Request a technical consultation</span>
                      <ArrowRight className="w-4 h-4 text-[#5E6775] transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
