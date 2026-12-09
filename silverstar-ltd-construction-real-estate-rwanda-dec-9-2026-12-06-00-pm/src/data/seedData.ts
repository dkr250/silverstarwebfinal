import type { CMSDatabaseState, SiteSnapshot } from '../types/cms';

export const GENERATED_IMAGES = {
  heroKigali: '/src/assets/images/hero_kigali_architecture_1795786002815.jpg',
  nyarutarama: '/src/assets/images/project_nyarutarama_residences_1795786003484.jpg',
  kiyovuCommercial: '/src/assets/images/project_kiyovu_commercial_1795786003174.jpg',
  kacyiruHeights: '/src/assets/images/project_kacyiru_heights_1795786004066.jpg',
  constructionTeam: '/src/assets/images/about_construction_team_1795786004316.jpg',
  interiorShowcase: '/src/assets/images/service_interior_showcase_1795786004965.jpg',
  livingWindowView: '/src/assets/images/interior_living_window_view_1795800273989.jpg',
  kitchenIslandAngle: '/src/assets/images/interior_kitchen_island_angle_1795800274790.jpg',
  masterBedroom: '/src/assets/images/interior_master_bedroom_1795800275501.jpg',
  luxuryBathroom: '/src/assets/images/interior_luxury_bathroom_1795800275656.jpg',
  balconyTerrace: '/src/assets/images/interior_balcony_terrace_1795800275780.jpg',
} as const;

const initialSnapshot: SiteSnapshot = {
  lastPublishedAt: '2026-11-20T09:30:00Z',
  company: {
    name: 'Silverstar Ltd',
    tagline: 'Building tomorrow, today.',
    logoUrl: '/assets/aistudio/logo_project-01__1__64354f87.png',
    foundedYear: '2016',
    headquarters: 'Kigali, Rwanda',
    aboutHeadline: 'Engineering enduring landmarks across Rwanda’s urban horizon.',
    aboutLead:
      'Silverstar Ltd is a Kigali-based construction and real estate development firm delivering residential, commercial, and mixed-use properties built to international structural and architectural standards.',
    backgroundStory:
      'Founded in Kigali in 2016, Silverstar Ltd brings together civil engineers, architects, quantity surveyors, and real estate asset managers under one disciplined delivery model. From early land feasibility and structural engineering through turnkey construction and long-term property stewardship, we build spaces that elevate everyday urban life in Rwanda while protecting investor value.',
    aboutImageUrl: GENERATED_IMAGES.constructionTeam,
    mission:
      'To design, construct, and manage resilient residential and commercial developments across Rwanda with uncompromising engineering rigor, transparent governance, and lasting architectural craft.',
    vision:
      'To be East Africa’s most trusted standard for sustainable urban construction and precision real estate development—shaping livable cities one landmark at a time.',
    values: [
      {
        id: 'val-1',
        title: 'Structural Integrity',
        description:
          'Every foundation, concrete mix, and structural frame undergoes independent geotechnical and QA verification before handover.',
      },
      {
        id: 'val-2',
        title: 'Architectural Restraint',
        description:
          'We favor timeless proportions, natural Kigali light, durable stone and timber finishes, and climate-responsive ventilation.',
      },
      {
        id: 'val-3',
        title: 'Schedule & Cost Discipline',
        description:
          'Milestone-driven procurement and transparent reporting keep investors, lenders, and homeowners aligned from excavation to commissioning.',
      },
      {
        id: 'val-4',
        title: 'Community Stewardship',
        description:
          'We invest in local Rwandan engineering talent, strict site safety culture, and low-impact drainage and solar readiness.',
      },
    ],
  },
  home: {
    heroTitle: 'Precision Construction & Real Estate Development in Rwanda.',
    heroSubtitle:
      'Silverstar Ltd designs, builds, and manages architectural residences and commercial landmarks across Kigali—delivering structural certainty and enduring investment value.',
    heroCtaLabel: 'Explore Projects',
    heroCtaTarget: '/projects',
    heroImageUrl: GENERATED_IMAGES.heroKigali,
    heroSlides: [
      {
        id: 'hero-slide-1',
        imageUrl: GENERATED_IMAGES.heroKigali,
        title: 'Kigali Urban Architecture',
        caption: 'Mixed-use commercial & residential developments across Kigali.',
      },
      {
        id: 'hero-slide-2',
        imageUrl: GENERATED_IMAGES.nyarutarama,
        title: 'Silverstar Residence — Nyarutarama',
        caption: 'Terraced hillside apartments and private courtyard villas.',
      },
      {
        id: 'hero-slide-3',
        imageUrl: GENERATED_IMAGES.kiyovuCommercial,
        title: 'Kiyovu Executive Plaza',
        caption: 'Grade-A corporate offices engineered for climate efficiency.',
      },
    ],
    showHeroSection: true,
    introHeading: 'Built for Kigali’s next generation of urban living.',
    introBody:
      'Operating from the heart of Kigali, Silverstar Ltd integrates civil construction, real estate development, and facility management into one accountable partner. Every project balances modern East African urbanism with exacting European-grade detailing.',
    showIntroSection: true,
    stats: [
      { id: 'st-1', value: '10+ Years', label: 'Engineering Presence', context: 'Operating in Kigali since 2016' },
      { id: 'st-2', value: '142,000 m²', label: 'Built & Under Delivery', context: 'Residential & commercial floor area' },
      { id: 'st-3', value: '18', label: 'Completed Landmarks', context: 'Across Nyarutarama, Kiyovu & Kacyiru' },
      { id: 'st-4', value: '99.4%', label: 'Milestone Adherence', context: 'Verified handover schedule record' },
    ],
    featuredProjectsHeading: 'Selected Developments',
    featuredProjectsSubheading: 'Signature residential and commercial builds across Kigali’s premier districts.',
    showFeaturedProjects: true,
    servicesHeading: 'Our Service',
    servicesSubheading: 'Single-point accountability from geotechnical feasibility to post-handover asset management.',
    showServicesSection: true,
  },
  services: [
    {
      id: 'srv-construction',
      orderLabel: '01',
      title: 'General & Turnkey Construction',
      shortSummary:
        'Reinforced concrete structures, commercial towers, and luxury residential builds executed with strict QA/QC engineering supervision.',
      fullDescription:
        'Our construction division manages complex multi-story builds, foundations on sloped Kigali terrain, MEP integration, and high-specification interior fit-outs. We maintain dedicated site safety officers, concrete testing schedules, and transparent weekly progress logs.',
      deliverables: [
        'Structural reinforced concrete & steel framing',
        'MEP (mechanical, electrical & plumbing) systems integration',
        'High-precision facade glazing & stone cladding',
        'Turnkey interior joinery and commissioning',
      ],
      imageUrl: GENERATED_IMAGES.constructionTeam,
      published: true,
    },
    {
      id: 'srv-development',
      orderLabel: '02',
      title: 'Real Estate Development',
      shortSummary:
        'End-to-end urban development from land acquisition and architectural programming to investor structuring and off-plan sales.',
      fullDescription:
        'Silverstar Ltd originates and co-develops prime residential estates and Grade-A office developments in Kigali. We align market absorption studies, Rwandan building code compliance, architectural master planning, and phased capital deployment.',
      deliverables: [
        'Site feasibility, zoning & financial modeling',
        'Architectural concept & permit coordination',
        'Phased development delivery & investor reporting',
        'Buyer handover, titling support & warranties',
      ],
      imageUrl: GENERATED_IMAGES.nyarutarama,
      published: true,
    },
    {
      id: 'srv-management',
      orderLabel: '03',
      title: 'Property Development & Management',
      shortSummary:
        'Long-term asset preservation, tenant curation, preventive maintenance, and service-charge stewardship for modern estates.',
      fullDescription:
        'A building’s value is protected long after keys are handed over. Our property management team oversees 24/7 facility engineering, landscaping, security coordination, preventative MEP servicing, and transparent owner association accounting.',
      deliverables: [
        'Preventive engineering & equipment maintenance',
        'Corporate & diplomatic tenant placement',
        'Facility operations & HOA financial reporting',
        'Energy, water & backup power optimization',
      ],
      imageUrl: GENERATED_IMAGES.kiyovuCommercial,
      published: true,
    },
    {
      id: 'srv-advisory',
      orderLabel: '04',
      title: 'Project Advisory & Quantity Surveying',
      shortSummary:
        'Independent cost control, value engineering, and technical due diligence for institutional landowners and private investors.',
      fullDescription:
        'We support institutional developers, diaspora investors, and family offices with realistic Bills of Quantities (BoQ), contractor tender evaluation, construction monitoring, and architectural value engineering.',
      deliverables: [
        'Detailed Bills of Quantities & cost benchmarking',
        'Value engineering without compromising finishes',
        'Independent site progress & quality audits',
        'Architectural visualization & pre-build planning',
      ],
      imageUrl: GENERATED_IMAGES.interiorShowcase,
      published: true,
    },
  ],
  projects: [
    {
      id: 'proj-nyarutarama',
      slug: 'silverstar-residence-nyarutarama',
      title: 'Silverstar Residence Nyarutarama',
      category: 'Ongoing',
      status: 'Under Construction',
      location: 'Nyarutarama, Kigali',
      areaSqm: '18,400 m²',
      unitsOrScale: '36 Luxury Suites & 6 Courtyard Villas',
      completionYear: '2027',
      summary:
        'Elevated hillside apartments and private courtyard villas featuring limestone facades, deep terraces, and a central lap pool.',
      description:
        'Positioned along one of Nyarutarama’s most serene ridges, Silverstar Residence pairs warm Rwandan stone masonry with anodized bronze mullions and floor-to-ceiling acoustic glazing. Every residence includes generous indoor-outdoor balconies, smart day-to-night lighting scenes, backup solar capacity, and underground resident parking.',
      coverImageUrl: GENERATED_IMAGES.nyarutarama,
      galleryImages: [
        GENERATED_IMAGES.nyarutarama,
        GENERATED_IMAGES.livingWindowView,
        GENERATED_IMAGES.kitchenIslandAngle,
        GENERATED_IMAGES.masterBedroom,
        GENERATED_IMAGES.luxuryBathroom,
        GENERATED_IMAGES.balconyTerrace,
      ],
      featured: true,
      published: true,
    },
    {
      id: 'proj-kiyovu',
      slug: 'kiyovu-executive-plaza',
      title: 'Kiyovu Executive Plaza',
      category: 'Completed',
      status: 'Completed',
      location: 'Kiyovu, Kigali',
      areaSqm: '24,600 m²',
      unitsOrScale: '11-Story Grade-A Corporate Tower',
      completionYear: '2025',
      summary:
        'A flagship commercial office tower with vertical solar-shading louvers, landscaped granite plaza, and column-free floor plates.',
      description:
        'Designed for multinational headquarters, financial institutions, and diplomatic missions in Kiyovu, this 11-story commercial landmark achieves remarkable daytime cooling efficiency through vertical architectural fins and double-glazed low-emissivity curtain walls. Silverstar Ltd served as lead developer, general contractor, and ongoing facility manager.',
      coverImageUrl: GENERATED_IMAGES.kiyovuCommercial,
      galleryImages: [
        GENERATED_IMAGES.kiyovuCommercial,
        GENERATED_IMAGES.heroKigali,
        GENERATED_IMAGES.constructionTeam,
        GENERATED_IMAGES.interiorShowcase,
      ],
      featured: true,
      published: true,
    },
    {
      id: 'proj-kacyiru',
      slug: 'kacyiru-hillside-terraces',
      title: 'Kacyiru Hillside Terraces',
      category: 'Completed',
      status: 'Completed',
      location: 'Kacyiru, Kigali',
      areaSqm: '11,200 m²',
      unitsOrScale: '24 Stepped Panorama Apartments',
      completionYear: '2024',
      summary:
        'Stepped concrete and cedar-soffit apartments engineered into Kigali’s natural hillside contours with uninterrupted valley vistas.',
      description:
        'Rather than flattening the natural slope of Kacyiru, Silverstar’s structural engineers anchored stepped terraced volumes into the hillside. Each residence enjoys a private cantilevered terrace, natural cross-ventilation, and warm timber ceilings crafted from sustainably sourced regional hardwood.',
      coverImageUrl: GENERATED_IMAGES.kacyiruHeights,
      galleryImages: [
        GENERATED_IMAGES.kacyiruHeights,
        GENERATED_IMAGES.interiorShowcase,
        GENERATED_IMAGES.balconyTerrace,
        GENERATED_IMAGES.nyarutarama,
      ],
      featured: true,
      published: true,
    },
    {
      id: 'proj-kimihurura',
      slug: 'kimihurura-skyline-exchange',
      title: 'Kimihurura Skyline Exchange',
      category: 'Real Estate',
      status: 'Upcoming',
      location: 'Kimihurura, Kigali',
      areaSqm: '32,000 m²',
      unitsOrScale: '16-Story Mixed-Use Retail & Residences',
      completionYear: '2028',
      summary:
        'A next-generation vertical neighborhood combining street-level boutique retail, flexible office suites, and sky residences.',
      description:
        'Overlooking the Kigali Convention Quarter, Kimihurura Skyline Exchange introduces landscaped podium gardens at three vertical intervals. Pre-construction geotechnical testing and BIM coordination are complete, with foundation piling scheduled to commence next quarter.',
      coverImageUrl: GENERATED_IMAGES.heroKigali,
      galleryImages: [
        GENERATED_IMAGES.heroKigali,
        GENERATED_IMAGES.kiyovuCommercial,
        GENERATED_IMAGES.interiorShowcase,
        GENERATED_IMAGES.livingWindowView,
        GENERATED_IMAGES.kitchenIslandAngle,
      ],
      featured: false,
      published: true,
    },
  ],
  pages: [
    {
      id: 'page-sustainability',
      slug: 'sustainability-standards',
      title: 'Quality & Sustainability',
      subtitle: 'How Silverstar Ltd builds climate-resilient developments across Rwanda.',
      showInNav: false,
      published: true,
      updatedAt: '2026-11-18T14:00:00Z',
      blocks: [
        {
          id: 'blk-1',
          type: 'hero',
          heading: 'Engineered for Rwanda’s climate and seismic standards.',
          body: 'From rainwater harvesting cisterns to passive solar louver shading, sustainability is engineered into our structural drawings from day one.',
          imageUrl: GENERATED_IMAGES.kacyiruHeights,
          ctaLabel: 'Discuss a Project',
          ctaTarget: '/contact',
        },
        {
          id: 'blk-2',
          type: 'two-column',
          heading: 'Material Testing & Site Safety Protocol',
          body: 'Every concrete batch is cube-tested at 7 and 28 days. All multi-story builds incorporate seismic reinforcement detailing, fire-rated riser shafts, and full PPE compliance on site.',
          imageUrl: GENERATED_IMAGES.constructionTeam,
        },
      ],
    },
  ],
  contact: {
    officeName: 'Silverstar Ltd — Corporate Headquarters',
    streetAddress: 'KG 9 Avenue, Plot 42, Nyarutarama',
    districtCity: 'Gasabo District, Kigali',
    country: 'Rwanda',
    phone: '+250 788 000 420',
    whatsapp: '+250 788 000 420',
    email: 'info@silverstar.rw',
    officeHours: 'Monday – Friday: 08:00 – 17:30 CAT · Saturday: 09:00 – 13:00 CAT',
    mapDistrictLabel: 'Nyarutarama · KG 9 Ave',
    coordinatesLabel: '1.9398° S, 30.1046° E',
  },
  instagramFeed: {
    enabled: true,
    accountHandle: '@silverstarltd',
    profileUrl: 'https://www.instagram.com/silverstarltd/',
    sectionHeading: 'On Site & Studio Feed',
    sectionSubheading:
      'Architectural progress, material finishes, and completed spaces across Kigali.',
    accessToken: '',
    embedUrl: '',
    posts: [
      {
        id: 'ig-1',
        imageUrl: GENERATED_IMAGES.nyarutarama,
        caption:
          'Evening illumination along the terraced stone facade at Silverstar Residence Nyarutarama.',
        postUrl: 'https://www.instagram.com/silverstarltd/',
        publishedAt: '2026-11-24',
      },
      {
        id: 'ig-2',
        imageUrl: GENERATED_IMAGES.constructionTeam,
        caption:
          'Weekly structural QA/QC walkthrough with our civil and MEP engineering leads in Kigali.',
        postUrl: 'https://www.instagram.com/silverstarltd/',
        publishedAt: '2026-11-20',
      },
      {
        id: 'ig-3',
        imageUrl: GENERATED_IMAGES.kiyovuCommercial,
        caption:
          'Vertical solar louvers and landscaped granite plaza completed at Kiyovu Executive Plaza.',
        postUrl: 'https://www.instagram.com/silverstarltd/',
        publishedAt: '2026-11-16',
      },
      {
        id: 'ig-4',
        imageUrl: GENERATED_IMAGES.livingWindowView,
        caption:
          'Floor-to-ceiling acoustic glazing framing panoramic hillside views across Kigali.',
        postUrl: 'https://www.instagram.com/silverstarltd/',
        publishedAt: '2026-11-12',
      },
      {
        id: 'ig-5',
        imageUrl: GENERATED_IMAGES.kitchenIslandAngle,
        caption:
          'Custom stone waterfall islands and warm timber joinery inside our flagship residences.',
        postUrl: 'https://www.instagram.com/silverstarltd/',
        publishedAt: '2026-11-08',
      },
      {
        id: 'ig-6',
        imageUrl: GENERATED_IMAGES.kacyiruHeights,
        caption:
          'Stepped terraces anchored seamlessly into Kacyiru’s natural hillside contours.',
        postUrl: 'https://www.instagram.com/silverstarltd/',
        publishedAt: '2026-11-04',
      },
    ],
  },
};

export const INITIAL_CMS_STATE: CMSDatabaseState = {
  published: structuredClone(initialSnapshot),
  draft: structuredClone(initialSnapshot),
  hasUnpublishedChanges: false,
  mediaLibrary: [
    {
      id: 'med-1',
      name: 'Kigali Mixed-Use Tower Hero',
      url: GENERATED_IMAGES.heroKigali,
      category: 'Architecture',
      addedAt: '2026-11-15T10:00:00Z',
    },
    {
      id: 'med-2',
      name: 'Nyarutarama Residences Twilight',
      url: GENERATED_IMAGES.nyarutarama,
      category: 'Architecture',
      addedAt: '2026-11-15T10:05:00Z',
    },
    {
      id: 'med-3',
      name: 'Kiyovu Financial Plaza',
      url: GENERATED_IMAGES.kiyovuCommercial,
      category: 'Architecture',
      addedAt: '2026-11-15T10:10:00Z',
    },
    {
      id: 'med-4',
      name: 'Kacyiru Stepped Terraces',
      url: GENERATED_IMAGES.kacyiruHeights,
      category: 'Architecture',
      addedAt: '2026-11-15T10:15:00Z',
    },
    {
      id: 'med-5',
      name: 'Silverstar Engineering Team On-Site',
      url: GENERATED_IMAGES.constructionTeam,
      category: 'Team',
      addedAt: '2026-11-15T10:20:00Z',
    },
    {
      id: 'med-6',
      name: 'Executive Apartment Kitchen & Lounge',
      url: GENERATED_IMAGES.interiorShowcase,
      category: 'Interior',
      addedAt: '2026-11-15T10:25:00Z',
    },
    {
      id: 'med-8',
      name: 'Living Room Panoramic Window View',
      url: GENERATED_IMAGES.livingWindowView,
      category: 'Interior',
      addedAt: '2026-11-26T09:05:00Z',
    },
    {
      id: 'med-9',
      name: 'Kitchen Waterfall Island Angle',
      url: GENERATED_IMAGES.kitchenIslandAngle,
      category: 'Interior',
      addedAt: '2026-11-26T09:10:00Z',
    },
    {
      id: 'med-10',
      name: 'Master Bedroom Suite',
      url: GENERATED_IMAGES.masterBedroom,
      category: 'Interior',
      addedAt: '2026-11-26T09:15:00Z',
    },
    {
      id: 'med-11',
      name: 'Spa Travertine Bathroom',
      url: GENERATED_IMAGES.luxuryBathroom,
      category: 'Interior',
      addedAt: '2026-11-26T09:20:00Z',
    },
    {
      id: 'med-12',
      name: 'Kigali Hillside Balcony Terrace',
      url: GENERATED_IMAGES.balconyTerrace,
      category: 'Interior',
      addedAt: '2026-11-26T09:25:00Z',
    },
  ],
  enquiries: [
    {
      id: 'enq-sample-1',
      fullName: 'Jean-Paul Habimana',
      email: 'jp.habimana@example.rw',
      phone: '+250 788 123 901',
      subject: 'Silverstar Residence Unit 3A Investment Enquiry',
      message:
        'Hello Silverstar team, I reviewed Silverstar Residence Nyarutarama online and would like to schedule a site tour next Tuesday.',
      submittedAt: '2026-11-24T11:20:00Z',
      status: 'New',
    },
  ],
};
