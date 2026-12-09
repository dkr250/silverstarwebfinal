export type ProjectCategory = 'Ongoing' | 'Completed' | 'Real Estate';
export type ProjectStatus = 'Completed' | 'Under Construction' | 'Upcoming';

export interface CompanyValue {
  id: string;
  title: string;
  description: string;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  logoUrl: string | null; // null renders the preserved geometric Silverstar SVG emblem
  foundedYear: string;
  headquarters: string;
  aboutHeadline: string;
  aboutLead: string;
  backgroundStory: string;
  aboutImageUrl: string;
  mission: string;
  vision: string;
  values: CompanyValue[];
}

export interface StatMetric {
  id: string;
  value: string;
  label: string;
  context: string;
}

export interface HeroSlide {
  id: string;
  imageUrl: string;
  title?: string;
  caption?: string;
}

export interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  heroCtaTarget: string;
  heroImageUrl: string;
  heroSlides?: HeroSlide[];
  showHeroSection: boolean;
  introHeading: string;
  introBody: string;
  showIntroSection: boolean;
  stats: StatMetric[];
  featuredProjectsHeading: string;
  featuredProjectsSubheading: string;
  showFeaturedProjects: boolean;
  servicesHeading: string;
  servicesSubheading: string;
  showServicesSection: boolean;
}

export interface ServiceItem {
  id: string;
  orderLabel: string;
  title: string;
  shortSummary: string;
  fullDescription: string;
  deliverables: string[];
  imageUrl: string;
  published: boolean;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  location: string;
  areaSqm: string;
  unitsOrScale: string;
  completionYear: string;
  summary: string;
  description: string;
  coverImageUrl: string;
  galleryImages: string[];
  featured: boolean;
  published: boolean;
}

export type PageBlockType = 'hero' | 'richtext' | 'two-column' | 'image-banner' | 'cta';

export interface PageBlock {
  id: string;
  type: PageBlockType;
  heading: string;
  body: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaTarget?: string;
}

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  showInNav: boolean;
  published: boolean;
  updatedAt: string;
  blocks: PageBlock[];
}

export interface ContactInfo {
  officeName: string;
  streetAddress: string;
  districtCity: string;
  country: string;
  phone: string;
  whatsapp: string;
  email: string;
  officeHours: string;
  mapDistrictLabel: string;
  coordinatesLabel: string;
}

export interface EnquirySubmission {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  submittedAt: string;
  status: 'New' | 'Reviewed';
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  category: 'Architecture' | 'Interior' | 'Team' | 'Uploaded';
  addedAt: string;
}

export interface InstagramPost {
  id: string;
  imageUrl: string;
  caption: string;
  postUrl: string;
  publishedAt?: string;
}

export interface InstagramFeedSettings {
  enabled: boolean;
  accountHandle: string;
  profileUrl: string;
  sectionHeading: string;
  sectionSubheading: string;
  accessToken?: string;
  embedUrl?: string;
  posts: InstagramPost[];
}

export interface SiteSnapshot {
  company: CompanyInfo;
  home: HomeContent;
  services: ServiceItem[];
  projects: ProjectItem[];
  pages: CustomPage[];
  contact: ContactInfo;
  instagramFeed: InstagramFeedSettings;
  lastPublishedAt: string;
}

export interface CMSDatabaseState {
  published: SiteSnapshot;
  draft: SiteSnapshot;
  mediaLibrary: MediaAsset[];
  enquiries: EnquirySubmission[];
  hasUnpublishedChanges: boolean;
}
