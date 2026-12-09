import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Check,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  GripVertical,
  Home,
  Image as ImageIcon,
  Inbox,
  Instagram,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import {
  OFFICIAL_SILVERSTAR_LOGO_URL,
  SilverstarLogo,
} from '../../components/SilverstarLogo';
import { ResilientImage } from '../../components/ResilientImage';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { GENERATED_IMAGES } from '../../data/seedData';
import { uploadImageFileToCmsStorage } from '../../utils/imageUpload';
import type {
  CustomPage,
  InstagramPost,
  PageBlockType,
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  ServiceItem,
} from '../../types/cms';

type AdminTab =
  | 'overview'
  | 'pages'
  | 'home'
  | 'projects'
  | 'instagram'
  | 'company'
  | 'contact'
  | 'media'
  | 'enquiries';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const {
    cmsState,
    draftSite,
    sessionUser,
    isPublishing,
    isSupabaseReady,
    setPreviewMode,
    logoutAdmin,
    updateCompany,
    updateHome,
    updateContact,
    updateInstagramFeed,
    setServices,
    setProjects,
    setPages,
    addMediaAsset,
    removeMediaAsset,
    toggleEnquiryStatus,
    deleteEnquiry,
    publishChanges,
    discardDraftChanges,
    resetAllToDefaults,
  } = useSiteData();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    () => draftSite.projects[0]?.id || '',
  );
  const [selectedPageId, setSelectedPageId] = useState<string>(
    () => draftSite.pages[0]?.id || '',
  );
  const [statusBanner, setStatusBanner] = useState<{
    message: string;
    variant: 'info' | 'success' | 'error';
  } | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const [pickerState, setPickerState] = useState<{
    open: boolean;
    title: string;
    onSelect: (url: string) => void;
  }>({ open: false, title: 'Select Image', onSelect: () => {} });

  const mediaUploadRef = useRef<HTMLInputElement | null>(null);
  const logoUploadRef = useRef<HTMLInputElement | null>(null);
  const heroSlideUploadRef = useRef<HTMLInputElement | null>(null);
  const projectPhotoUploadRef = useRef<HTMLInputElement | null>(null);
  const instagramPostUploadRef = useRef<HTMLInputElement | null>(null);
  const [draggedPhotoIdx, setDraggedPhotoIdx] = useState<number | null>(null);
  const [dragOverPhotoIdx, setDragOverPhotoIdx] = useState<number | null>(null);
  const [draggedIgIdx, setDraggedIgIdx] = useState<number | null>(null);
  const [dragOverIgIdx, setDragOverIgIdx] = useState<number | null>(null);
  const [uploadingArea, setUploadingArea] = useState<
    null | 'media' | 'logo' | 'hero' | 'project' | 'instagram'
  >(null);

  const notify = (msg: string, variant: 'info' | 'success' | 'error' = 'info') => {
    if (bannerTimerRef.current) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    setStatusBanner({ message: msg, variant });
    if (variant !== 'error') {
      bannerTimerRef.current = window.setTimeout(() => {
        setStatusBanner(null);
        bannerTimerRef.current = null;
      }, 5000);
    }
  };

  const openPicker = (title: string, onSelect: (url: string) => void) => {
    setPickerState({ open: true, title, onSelect });
  };

  const handlePublish = async () => {
    const result = await publishChanges();
    if (result.ok) {
      notify(result.message, 'success');
    } else {
      notify(result.message, 'error');
    }
  };

  const handlePreviewWebsite = () => {
    setPreviewMode(true);
    onNavigate('/');
  };

  const handleLogout = async () => {
    await logoutAdmin();
    onNavigate('/');
  };

  const selectedProject =
    draftSite.projects.find((p) => p.id === selectedProjectId) || draftSite.projects[0];
  const selectedPage = draftSite.pages.find((p) => p.id === selectedPageId) || draftSite.pages[0];

  const handleAddProject = () => {
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      slug: `new-project-${Date.now()}`,
      title: 'New Kigali Development',
      category: 'Ongoing',
      status: 'Under Construction',
      location: 'Kigali, Rwanda',
      areaSqm: '8,500 m²',
      unitsOrScale: '20 Luxury Units',
      completionYear: '2027',
      summary: 'Modern residential or commercial development designed by Silverstar Ltd.',
      description:
        'Full architectural description, engineering details, and location benefits.',
      coverImageUrl: GENERATED_IMAGES.nyarutarama,
      galleryImages: [GENERATED_IMAGES.nyarutarama],
      featured: false,
      published: false,
    };
    setProjects((prev) => [newProj, ...prev]);
    setSelectedProjectId(newProj.id);
    notify('New draft project created.');
  };

  const handleAddPage = () => {
    const newPg: CustomPage = {
      id: `page-${Date.now()}`,
      slug: `custom-page-${Date.now().toString().slice(-4)}`,
      title: 'New Custom Page',
      subtitle: 'Add a concise subtitle for visitors.',
      showInNav: true,
      published: false,
      updatedAt: new Date().toISOString(),
      blocks: [
        {
          id: `blk-${Date.now()}`,
          type: 'richtext',
          heading: 'Section Heading',
          body: 'Write your page content here. You can add images, two-column blocks, and call-to-action sections.',
        },
      ],
    };
    setPages((prev) => [...prev, newPg]);
    setSelectedPageId(newPg.id);
    notify('Created new draft page.');
  };

  const handleAddService = () => {
    const num = String(draftSite.services.length + 1).padStart(2, '0');
    const newSrv: ServiceItem = {
      id: `srv-${Date.now()}`,
      orderLabel: num,
      title: 'New Engineering Service',
      shortSummary: 'Concise summary of this Silverstar Ltd service offering.',
      fullDescription: 'Detailed explanation of methodology, quality standards, and outcomes.',
      deliverables: ['Feasibility & engineering design', 'On-site supervision'],
      imageUrl: GENERATED_IMAGES.constructionTeam,
      published: true,
    };
    setServices((prev) => [...prev, newSrv]);
    notify('Added new service item.');
  };

  const handleDirectMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingArea('media');
    try {
      const publicUrl = await uploadImageFileToCmsStorage(file, {
        folder: 'media',
        maxDimension: 1600,
        quality: 0.82,
      });
      addMediaAsset({
        id: `med-${Date.now()}`,
        name: file.name.replace(/\.[^/.]+$/, ''),
        url: publicUrl,
        category: 'Uploaded',
        addedAt: new Date().toISOString(),
      });
      notify(`Uploaded "${file.name}" to Media Library.`, 'success');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : `Failed to upload "${file.name}".`,
        'error',
      );
    } finally {
      e.target.value = '';
      setUploadingArea(null);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingArea('logo');
    try {
      const publicUrl = await uploadImageFileToCmsStorage(file, {
        folder: 'branding',
        maxDimension: 1600,
        quality: 0.82,
      });
      updateCompany((c) => ({ ...c, logoUrl: publicUrl }));
      notify('Uploaded company logo to cms-media and updated draft.', 'success');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to upload company logo.',
        'error',
      );
    } finally {
      e.target.value = '';
      setUploadingArea(null);
    }
  };

  const handleHeroSlidesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setUploadingArea('hero');
    const newSlides: { id: string; imageUrl: string; title: string; caption: string }[] = [];
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const publicUrl = await uploadImageFileToCmsStorage(file, {
          folder: 'hero',
          maxDimension: 1600,
          quality: 0.82,
        });
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        addMediaAsset({
          id: `med-${Date.now()}-${i}`,
          name: cleanName,
          url: publicUrl,
          category: 'Uploaded',
          addedAt: new Date().toISOString(),
        });
        newSlides.push({
          id: `hero-slide-${Date.now()}-${i}`,
          imageUrl: publicUrl,
          title: cleanName,
          caption: '',
        });
      }
      updateHome((h) => {
        const existing =
          h.heroSlides ??
          (h.heroImageUrl
            ? [
                {
                  id: 'hero-slide-init',
                  imageUrl: h.heroImageUrl,
                  title: 'Kigali Urban Architecture',
                  caption: '',
                },
              ]
            : []);
        const updated = [...existing, ...newSlides];
        return {
          ...h,
          heroSlides: updated,
          heroImageUrl: updated[0]?.imageUrl || h.heroImageUrl,
        };
      });
      notify(
        `Uploaded ${newSlides.length} hero ${newSlides.length === 1 ? 'slide' : 'slides'} to draft.`,
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to upload hero slideshow image.',
        'error',
      );
    } finally {
      e.target.value = '';
      setUploadingArea(null);
    }
  };

  const handleProjectPhotosUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    projectId: string,
  ) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setUploadingArea('project');
    const uploadedUrls: string[] = [];
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const publicUrl = await uploadImageFileToCmsStorage(file, {
          folder: 'projects',
          maxDimension: 1600,
          quality: 0.82,
        });
        addMediaAsset({
          id: `med-${Date.now()}-${i}`,
          name: file.name.replace(/\.[^/.]+$/, ''),
          url: publicUrl,
          category: 'Uploaded',
          addedAt: new Date().toISOString(),
        });
        uploadedUrls.push(publicUrl);
      }
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                coverImageUrl: p.coverImageUrl || uploadedUrls[0],
                galleryImages: [...p.galleryImages, ...uploadedUrls],
              }
            : p,
        ),
      );
      notify(
        `Uploaded ${uploadedUrls.length} ${uploadedUrls.length === 1 ? 'photograph' : 'photographs'} to project gallery.`,
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to upload project photograph.',
        'error',
      );
    } finally {
      e.target.value = '';
      setUploadingArea(null);
    }
  };

  const moveProjectPhoto = (projectId: string, fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        if (
          fromIdx < 0 ||
          toIdx < 0 ||
          fromIdx >= p.galleryImages.length ||
          toIdx >= p.galleryImages.length
        ) {
          return p;
        }
        const list = [...p.galleryImages];
        const [moved] = list.splice(fromIdx, 1);
        list.splice(toIdx, 0, moved);
        return { ...p, galleryImages: list };
      }),
    );
  };

  const handleInstagramPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setUploadingArea('instagram');
    const newPosts: InstagramPost[] = [];
    const defaultProfile =
      draftSite.instagramFeed.profileUrl || 'https://www.instagram.com/silverstarltd/';
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const publicUrl = await uploadImageFileToCmsStorage(file, {
          folder: 'instagram',
          maxDimension: 1600,
          quality: 0.82,
        });
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        addMediaAsset({
          id: `med-${Date.now()}-${i}`,
          name: cleanName,
          url: publicUrl,
          category: 'Uploaded',
          addedAt: new Date().toISOString(),
        });
        newPosts.push({
          id: `ig-${Date.now()}-${i}`,
          imageUrl: publicUrl,
          caption: `${cleanName} — Silverstar Ltd Kigali.`,
          postUrl: defaultProfile,
          publishedAt: new Date().toISOString().slice(0, 10),
        });
      }
      updateInstagramFeed((ig) => ({
        ...ig,
        posts: [...newPosts, ...ig.posts],
      }));
      notify(
        `Uploaded ${newPosts.length} ${newPosts.length === 1 ? 'post' : 'posts'} to Instagram feed.`,
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to upload Instagram post image.',
        'error',
      );
    } finally {
      e.target.value = '';
      setUploadingArea(null);
    }
  };

  const moveInstagramPost = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    updateInstagramFeed((ig) => {
      if (
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= ig.posts.length ||
        toIdx >= ig.posts.length
      ) {
        return ig;
      }
      const list = [...ig.posts];
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...ig, posts: list };
    });
  };

  const sidebarItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'pages', label: 'Pages & Builder', icon: FileText },
    { id: 'home', label: 'Homepage & Banners', icon: Home },
    { id: 'projects', label: 'Projects & Photos', icon: FolderKanban },
    { id: 'instagram', label: 'Instagram Feed', icon: Instagram },
    { id: 'company', label: 'Company & Services', icon: Building2 },
    { id: 'contact', label: 'Contact Details', icon: Mail },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'enquiries', label: 'Visitor Enquiries', icon: Inbox },
  ];

  return (
    <div className="min-h-screen bg-[#F4F5F8] flex flex-col lg:flex-row text-[#13161C]">
      {/* Left Sidebar Navigation */}
      <aside className="lg:w-64 bg-architectural-dark text-white shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#2A303C]">
        <div>
          <div className="p-5 border-b border-white/10">
            <SilverstarLogo
              logoUrl={draftSite.company.logoUrl}
              companyName={draftSite.company.name}
              variant="light-text"
              size="sidebar"
            />
            <div className="text-[11px] text-[#9CA5B4] mt-2.5 tracking-wide">
              Content Management System
            </div>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto" aria-label="Dashboard sections">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded text-xs font-medium transition-all whitespace-nowrap shrink-0 text-left ${
                    active
                      ? 'bg-gradient-to-r from-white to-[#D7DCE4] text-[#13161C] font-semibold shadow-sm'
                      : 'text-[#C8CFD9] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === 'enquiries' &&
                    cmsState.enquiries.filter((e) => e.status === 'New').length > 0 && (
                      <span className="ml-auto font-mono text-[11px] tabular-nums opacity-85">
                        ({cmsState.enquiries.filter((e) => e.status === 'New').length})
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 hidden lg:block space-y-2">
          {sessionUser?.email && (
            <div className="px-3 py-2 rounded bg-white/5 border border-white/10 space-y-0.5 mb-1">
              <div className="text-[11px] font-mono text-[#E4E8EE] truncate">
                {sessionUser.email}
              </div>
              <div className="text-[10px] text-[#9CA5B4] tracking-wide">Role: web_admin</div>
            </div>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded text-xs text-[#C8CFD9] hover:bg-white/10 hover:text-white transition-colors"
          >
            <Globe className="w-4 h-4" />
            View Live Website
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded text-xs text-[#C8CFD9] hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Action Bar */}
        <header className="bg-white/95 backdrop-blur-md border-b border-[#DCE0E7] px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-semibold text-[#13161C]">
              {sidebarItems.find((i) => i.id === activeTab)?.label}
            </span>
            <span className="text-[#C8CFD9]">/</span>
            <span
              className={`text-xs font-medium ${
                cmsState.hasUnpublishedChanges ? 'text-amber-700' : 'text-[#4A5260]'
              }`}
            >
              {cmsState.hasUnpublishedChanges ? 'Unpublished Draft Changes' : 'All Changes Published'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {cmsState.hasUnpublishedChanges && (
              <button
                type="button"
                onClick={() => {
                  discardDraftChanges();
                  notify('Discarded unpublished draft changes.');
                }}
                className="px-3 py-2 rounded border border-[#C8CFD9] text-xs font-medium text-[#4A5260] hover:bg-[#F5F6F8] hover:text-[#13161C] whitespace-nowrap transition-colors"
              >
                Discard Draft
              </button>
            )}
            <button
              type="button"
              onClick={handlePreviewWebsite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#C8CFD9] text-xs font-semibold text-[#13161C] hover:bg-[#F5F6F8] whitespace-nowrap transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#5E6775]" />
              Preview Website
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPublishing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded charcoal-metallic-btn text-xs font-semibold whitespace-nowrap disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5 text-[#D7DCE4]" />
              {isPublishing ? 'Publishing…' : 'Publish Changes'}
            </button>
          </div>
        </header>

        {statusBanner && (
          <div
            role="status"
            className={`sticky top-[61px] z-20 border-b px-4 sm:px-8 py-2.5 text-xs font-medium flex items-center justify-between gap-4 ${
              statusBanner.variant === 'error'
                ? 'bg-red-50 text-red-900 border-red-200'
                : statusBanner.variant === 'success'
                  ? 'bg-emerald-950 text-emerald-50 border-emerald-800/60'
                  : 'bg-[#13161C] text-[#E4E8EE] border-white/10'
            }`}
          >
            <span>{statusBanner.message}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className={`shrink-0 underline-offset-2 hover:underline ${
                statusBanner.variant === 'error'
                  ? 'text-red-700 hover:text-red-950'
                  : 'text-[#9CA5B4] hover:text-white'
              }`}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Viewport Content */}
        <main className="p-4 sm:p-8 flex-1 max-w-[1400px] w-full mx-auto space-y-6">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <div className="text-xs text-slate-500">Total Projects</div>
                  <div className="font-display text-2xl font-semibold text-[#13161C] tabular-nums mt-1">
                    {draftSite.projects.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    {draftSite.projects.filter((p) => p.published).length} published live
                  </div>
                </div>
                <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <div className="text-xs text-slate-500">Website Pages</div>
                  <div className="font-display text-2xl font-semibold text-[#13161C] tabular-nums mt-1">
                    {5 + draftSite.pages.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    {draftSite.pages.length} custom CMS pages
                  </div>
                </div>
                <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <div className="text-xs text-slate-500">Media Library</div>
                  <div className="font-display text-2xl font-semibold text-[#13161C] tabular-nums mt-1">
                    {cmsState.mediaLibrary.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    stored architectural assets
                  </div>
                </div>
                <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <div className="text-xs text-slate-500">Visitor Enquiries</div>
                  <div className="font-display text-2xl font-semibold text-[#13161C] tabular-nums mt-1">
                    {cmsState.enquiries.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    {cmsState.enquiries.filter((e) => e.status === 'New').length} awaiting review
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-lg border border-slate-200 p-6 space-y-4">
                  <h2 className="font-display text-lg font-semibold text-[#13161C]">
                    Quick Site Actions
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('home')}
                      className="p-4 rounded border border-slate-200 text-left hover:border-[#5E6775] transition-colors"
                    >
                      <div className="text-sm font-semibold text-[#13161C]">Edit Hero & Banners</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Update homepage headlines, photography, and key metrics.
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('projects')}
                      className="p-4 rounded border border-slate-200 text-left hover:border-[#5E6775] transition-colors"
                    >
                      <div className="text-sm font-semibold text-[#13161C]">Manage Projects</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Add developments, upload photos, and set delivery status.
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('pages')}
                      className="p-4 rounded border border-slate-200 text-left hover:border-[#5E6775] transition-colors"
                    >
                      <div className="text-sm font-semibold text-[#13161C]">Create New Page</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Assemble custom pages using visual content blocks.
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('company')}
                      className="p-4 rounded border border-slate-200 text-left hover:border-[#5E6775] transition-colors"
                    >
                      <div className="text-sm font-semibold text-[#13161C]">Company & Services</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Edit corporate profile, mission, values, and services.
                      </div>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-lg border border-slate-200 p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="font-display text-lg font-semibold text-[#13161C]">
                      Published Website Storage
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isSupabaseReady
                        ? 'Publishing saves live Silverstar Ltd content to Supabase (site_cms_state) for all visitors with local browser storage fallback. Use Reset Demo Data anytime to restore original content in your draft.'
                        : 'Changes currently persist in your browser’s local storage fallback. Configure Supabase credentials to sync published updates across all visitors.'}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-mono">
                      Published: {new Date(cmsState.published.lastPublishedAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        resetAllToDefaults();
                        notify('Restored original Silverstar Ltd demonstration data.');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Demo Data
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PAGES & BUILDER */}
          {activeTab === 'pages' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white rounded-lg border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-[#13161C]">
                    Custom CMS Pages
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddPage}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#13161C] text-white text-xs font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    New Page
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {draftSite.pages.map((pg) => (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => setSelectedPageId(pg.id)}
                      className={`w-full py-3 px-3 text-left rounded transition-colors ${
                        selectedPage?.id === pg.id ? 'bg-slate-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#13161C]">{pg.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        /page/{pg.slug} · {pg.published ? 'Published' : 'Unpublished'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedPage && (
                <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200 p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                    <h3 className="font-display text-lg font-semibold text-[#13161C]">
                      Editing: {selectedPage.title}
                    </h3>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs">
                        <input
                          type="checkbox"
                          checked={selectedPage.showInNav}
                          onChange={(e) =>
                            setPages((prev) =>
                              prev.map((p) =>
                                p.id === selectedPage.id
                                  ? { ...p, showInNav: e.target.checked }
                                  : p,
                              ),
                            )
                          }
                        />
                        Show in Mobile/Footer Nav
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={selectedPage.published}
                          onChange={(e) =>
                            setPages((prev) =>
                              prev.map((p) =>
                                p.id === selectedPage.id
                                  ? { ...p, published: e.target.checked }
                                  : p,
                              ),
                            )
                          }
                        />
                        Published
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setPages((prev) => prev.filter((p) => p.id !== selectedPage.id));
                          notify('Deleted page from draft.');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                        aria-label="Delete page"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Page Title
                      </label>
                      <input
                        type="text"
                        value={selectedPage.title}
                        onChange={(e) =>
                          setPages((prev) =>
                            prev.map((p) =>
                              p.id === selectedPage.id ? { ...p, title: e.target.value } : p,
                            ),
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={selectedPage.slug}
                        onChange={(e) =>
                          setPages((prev) =>
                            prev.map((p) =>
                              p.id === selectedPage.id
                                ? {
                                    ...p,
                                    slug: e.target.value
                                      .toLowerCase()
                                      .replace(/[^a-z0-9-]/g, '-'),
                                  }
                                : p,
                            ),
                          )
                        }
                        className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Page Subtitle
                    </label>
                    <input
                      type="text"
                      value={selectedPage.subtitle}
                      onChange={(e) =>
                        setPages((prev) =>
                          prev.map((p) =>
                            p.id === selectedPage.id ? { ...p, subtitle: e.target.value } : p,
                          ),
                        )
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>

                  {/* Page Content Blocks */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-[#13161C]">Page Sections</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          ['hero', 'richtext', 'two-column', 'image-banner', 'cta'] as PageBlockType[]
                        ).map((bType) => (
                          <button
                            key={bType}
                            type="button"
                            onClick={() =>
                              setPages((prev) =>
                                prev.map((p) =>
                                  p.id === selectedPage.id
                                    ? {
                                        ...p,
                                        blocks: [
                                          ...p.blocks,
                                          {
                                            id: `blk-${Date.now()}`,
                                            type: bType,
                                            heading: `New ${bType} section`,
                                            body: 'Enter section copy here.',
                                            imageUrl:
                                              bType === 'hero' ||
                                              bType === 'two-column' ||
                                              bType === 'image-banner'
                                                ? GENERATED_IMAGES.heroKigali
                                                : undefined,
                                            ctaLabel:
                                              bType === 'hero' || bType === 'cta'
                                                ? 'Contact Us'
                                                : undefined,
                                            ctaTarget: '/contact',
                                          },
                                        ],
                                      }
                                    : p,
                                ),
                              )
                            }
                            className="px-2.5 py-1 rounded border border-slate-300 text-[11px] font-medium hover:bg-slate-50"
                          >
                            + {bType}
                          </button>
                        ))}
                      </div>
                    </div>

                    {selectedPage.blocks.map((blk) => (
                      <div
                        key={blk.id}
                        className="p-4 rounded border border-slate-200 bg-slate-50 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#4A5260] capitalize">
                            {blk.type.replace('-', ' ')} Block
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setPages((prev) =>
                                prev.map((p) =>
                                  p.id === selectedPage.id
                                    ? { ...p, blocks: p.blocks.filter((b) => b.id !== blk.id) }
                                    : p,
                                ),
                              )
                            }
                            className="text-slate-400 hover:text-red-600"
                            aria-label="Delete block"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <input
                          type="text"
                          value={blk.heading}
                          onChange={(e) =>
                            setPages((prev) =>
                              prev.map((p) =>
                                p.id === selectedPage.id
                                  ? {
                                      ...p,
                                      blocks: p.blocks.map((b) =>
                                        b.id === blk.id ? { ...b, heading: e.target.value } : b,
                                      ),
                                    }
                                  : p,
                              ),
                            )
                          }
                          className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded"
                          placeholder="Block Heading"
                        />

                        <textarea
                          rows={3}
                          value={blk.body}
                          onChange={(e) =>
                            setPages((prev) =>
                              prev.map((p) =>
                                p.id === selectedPage.id
                                  ? {
                                      ...p,
                                      blocks: p.blocks.map((b) =>
                                        b.id === blk.id ? { ...b, body: e.target.value } : b,
                                      ),
                                    }
                                  : p,
                              ),
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded"
                        />

                        {(blk.type === 'hero' ||
                          blk.type === 'two-column' ||
                          blk.type === 'image-banner') && (
                          <div className="flex items-center gap-3">
                            {blk.imageUrl && (
                              <div className="w-20 h-14 rounded overflow-hidden border border-slate-200 shrink-0">
                                <ResilientImage src={blk.imageUrl} alt={blk.heading} />
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                openPicker('Choose Block Image', (url) =>
                                  setPages((prev) =>
                                    prev.map((p) =>
                                      p.id === selectedPage.id
                                        ? {
                                            ...p,
                                            blocks: p.blocks.map((b) =>
                                              b.id === blk.id ? { ...b, imageUrl: url } : b,
                                            ),
                                          }
                                        : p,
                                    ),
                                  ),
                                )
                              }
                              className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-medium"
                            >
                              Change Image
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. HOMEPAGE SECTIONS & BANNERS */}
          {activeTab === 'home' && (
            <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-8">
              <div className="space-y-4 pb-6 border-b border-slate-200">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#13161C]">
                    Hero Banner Section
                  </h2>
                  <label className="inline-flex items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={draftSite.home.showHeroSection}
                      onChange={(e) =>
                        updateHome((h) => ({ ...h, showHeroSection: e.target.checked }))
                      }
                    />
                    Visible on Home
                  </label>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Hero Headline
                      </label>
                      <input
                        type="text"
                        value={draftSite.home.heroTitle}
                        onChange={(e) =>
                          updateHome((h) => ({ ...h, heroTitle: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Hero Subheadline
                      </label>
                      <textarea
                        rows={3}
                        value={draftSite.home.heroSubtitle}
                        onChange={(e) =>
                          updateHome((h) => ({ ...h, heroSubtitle: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Primary CTA Label
                        </label>
                        <input
                          type="text"
                          value={draftSite.home.heroCtaLabel}
                          onChange={(e) =>
                            updateHome((h) => ({ ...h, heroCtaLabel: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          CTA Route Target
                        </label>
                        <input
                          type="text"
                          value={draftSite.home.heroCtaTarget}
                          onChange={(e) =>
                            updateHome((h) => ({ ...h, heroCtaTarget: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-xs font-medium text-slate-700">
                        Hero Slideshow Images ({(draftSite.home.heroSlides || []).length})
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={heroSlideUploadRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleHeroSlidesUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingArea === 'hero'}
                          onClick={() => heroSlideUploadRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#13161C] text-white text-xs font-semibold hover:bg-[#1D212A] disabled:opacity-60"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#C8CFD9]" />
                          {uploadingArea === 'hero' ? 'Uploading…' : 'Upload Slide'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openPicker('Add Hero Slideshow Image', (url) =>
                              updateHome((h) => {
                                const existing =
                                  h.heroSlides ??
                                  (h.heroImageUrl
                                    ? [
                                        {
                                          id: 'hero-slide-init',
                                          imageUrl: h.heroImageUrl,
                                          title: 'Kigali Urban Architecture',
                                          caption: '',
                                        },
                                      ]
                                    : []);
                                const updated = [
                                  ...existing,
                                  {
                                    id: `hero-slide-${Date.now()}`,
                                    imageUrl: url,
                                    title: '',
                                    caption: '',
                                  },
                                ];
                                return {
                                  ...h,
                                  heroSlides: updated,
                                  heroImageUrl: updated[0]?.imageUrl || h.heroImageUrl,
                                };
                              }),
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 text-xs font-semibold text-[#13161C] hover:bg-slate-50"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          From Library
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                      {(draftSite.home.heroSlides || []).length === 0 ? (
                        <div className="p-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
                          <p className="text-xs text-slate-600">
                            No slideshow images added yet. Upload images or select from the Media
                            Library.
                          </p>
                        </div>
                      ) : (
                        (draftSite.home.heroSlides || []).map((slide, idx, arr) => (
                          <div
                            key={slide.id}
                            className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-2.5"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-28 aspect-[16/10] rounded overflow-hidden border border-slate-300 bg-[#0C0E12] shrink-0">
                                <ResilientImage
                                  src={slide.imageUrl}
                                  alt={slide.title || `Hero slide ${idx + 1}`}
                                  className="w-full h-full object-contain"
                                />
                              </div>

                              <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] font-semibold text-[#4A5260]">
                                    Slide {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() =>
                                        updateHome((h) => {
                                          const list = [...(h.heroSlides || [])];
                                          if (idx <= 0) return h;
                                          [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
                                          return {
                                            ...h,
                                            heroSlides: list,
                                            heroImageUrl: list[0]?.imageUrl || h.heroImageUrl,
                                          };
                                        })
                                      }
                                      className="p-1 rounded border border-slate-200 bg-white text-slate-600 hover:text-[#13161C] disabled:opacity-40"
                                      aria-label={`Move slide ${idx + 1} up`}
                                      title="Move up"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === arr.length - 1}
                                      onClick={() =>
                                        updateHome((h) => {
                                          const list = [...(h.heroSlides || [])];
                                          if (idx >= list.length - 1) return h;
                                          [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
                                          return {
                                            ...h,
                                            heroSlides: list,
                                            heroImageUrl: list[0]?.imageUrl || h.heroImageUrl,
                                          };
                                        })
                                      }
                                      className="p-1 rounded border border-slate-200 bg-white text-slate-600 hover:text-[#13161C] disabled:opacity-40"
                                      aria-label={`Move slide ${idx + 1} down`}
                                      title="Move down"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openPicker(`Replace Image for Slide ${idx + 1}`, (url) =>
                                          updateHome((h) => {
                                            const list = (h.heroSlides || []).map((s) =>
                                              s.id === slide.id ? { ...s, imageUrl: url } : s,
                                            );
                                            return {
                                              ...h,
                                              heroSlides: list,
                                              heroImageUrl: list[0]?.imageUrl || h.heroImageUrl,
                                            };
                                          }),
                                        )
                                      }
                                      className="px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-medium text-[#13161C] hover:bg-slate-100"
                                    >
                                      Change
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateHome((h) => {
                                          const list = (h.heroSlides || []).filter(
                                            (s) => s.id !== slide.id,
                                          );
                                          return {
                                            ...h,
                                            heroSlides: list,
                                            heroImageUrl: list[0]?.imageUrl || h.heroImageUrl,
                                          };
                                        })
                                      }
                                      className="p-1 text-slate-400 hover:text-red-600"
                                      aria-label={`Remove slide ${idx + 1}`}
                                      title="Remove slide"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <input
                                  type="text"
                                  value={slide.title || ''}
                                  onChange={(e) =>
                                    updateHome((h) => ({
                                      ...h,
                                      heroSlides: (h.heroSlides || []).map((s) =>
                                        s.id === slide.id ? { ...s, title: e.target.value } : s,
                                      ),
                                    }))
                                  }
                                  placeholder="Slide title (optional)"
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                                />
                                <input
                                  type="text"
                                  value={slide.caption || ''}
                                  onChange={(e) =>
                                    updateHome((h) => ({
                                      ...h,
                                      heroSlides: (h.heroSlides || []).map((s) =>
                                        s.id === slide.id ? { ...s, caption: e.target.value } : s,
                                      ),
                                    }))
                                  }
                                  placeholder="Slide caption (optional)"
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                                />
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Company Introduction & Stats */}
              <div className="space-y-4 pb-6 border-b border-slate-200">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#13161C]">
                    Introduction & Key Figures
                  </h2>
                  <label className="inline-flex items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={draftSite.home.showIntroSection}
                      onChange={(e) =>
                        updateHome((h) => ({ ...h, showIntroSection: e.target.checked }))
                      }
                    />
                    Visible on Home
                  </label>
                </div>

                <input
                  type="text"
                  value={draftSite.home.introHeading}
                  onChange={(e) =>
                    updateHome((h) => ({ ...h, introHeading: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
                <textarea
                  rows={3}
                  value={draftSite.home.introBody}
                  onChange={(e) => updateHome((h) => ({ ...h, introBody: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  {draftSite.home.stats.map((st) => (
                    <div key={st.id} className="p-3 rounded border border-slate-200 bg-slate-50 space-y-2">
                      <input
                        type="text"
                        value={st.value}
                        onChange={(e) =>
                          updateHome((h) => ({
                            ...h,
                            stats: h.stats.map((item) =>
                              item.id === st.id ? { ...item, value: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-sm font-semibold bg-white border border-slate-300 rounded tabular-nums"
                      />
                      <input
                        type="text"
                        value={st.label}
                        onChange={(e) =>
                          updateHome((h) => ({
                            ...h,
                            stats: h.stats.map((item) =>
                              item.id === st.id ? { ...item, label: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* 4. PROJECTS & PHOTOS */}
          {activeTab === 'projects' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white rounded-lg border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-[#13161C]">
                    All Projects
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddProject}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#13161C] text-white text-xs font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Project
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {draftSite.projects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setSelectedProjectId(proj.id)}
                      className={`w-full py-3 px-3 text-left rounded flex items-center gap-3 transition-colors ${
                        selectedProject?.id === proj.id ? 'bg-slate-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-12 h-10 rounded overflow-hidden border border-slate-200 shrink-0">
                        <ResilientImage src={proj.coverImageUrl} alt={proj.title} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#13161C] truncate">
                          {proj.title}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {proj.category} · {proj.published ? 'Published' : 'Draft'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedProject && (
                <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200 p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                    <h3 className="font-display text-lg font-semibold text-[#13161C]">
                      {selectedProject.title}
                    </h3>
                    <div className="flex items-center gap-4">
                      <label className="inline-flex items-center gap-1.5 text-xs">
                        <input
                          type="checkbox"
                          checked={selectedProject.featured}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((p) =>
                                p.id === selectedProject.id
                                  ? { ...p, featured: e.target.checked }
                                  : p,
                              ),
                            )
                          }
                        />
                        Featured on Home
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={selectedProject.published}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((p) =>
                                p.id === selectedProject.id
                                  ? { ...p, published: e.target.checked }
                                  : p,
                              ),
                            )
                          }
                        />
                        Published
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setProjects((prev) => prev.filter((p) => p.id !== selectedProject.id));
                          notify('Deleted project from draft.');
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                        aria-label="Delete project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Project Title
                      </label>
                      <input
                        type="text"
                        value={selectedProject.title}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === selectedProject.id ? { ...p, title: e.target.value } : p,
                            ),
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={selectedProject.location}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === selectedProject.id
                                ? { ...p, location: e.target.value }
                                : p,
                            ),
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Category <span className="text-red-600">*</span>
                      </label>
                      <select
                        required
                        value={selectedProject.category}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === selectedProject.id
                                ? { ...p, category: e.target.value as ProjectCategory }
                                : p,
                            ),
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
                      >
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                        <option value="Real Estate">Real Estate</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Status
                      </label>
                      <select
                        value={selectedProject.status}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === selectedProject.id
                                ? { ...p, status: e.target.value as ProjectStatus }
                                : p,
                            ),
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
                      >
                        <option>Completed</option>
                        <option>Under Construction</option>
                        <option>Upcoming</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Area (m²)
                      </label>
                      <input
                        type="text"
                        value={selectedProject.areaSqm}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === selectedProject.id ? { ...p, areaSqm: e.target.value } : p,
                            ),
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Completion Year
                      </label>
                      <input
                        type="text"
                        value={selectedProject.completionYear}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.id === selectedProject.id
                                ? { ...p, completionYear: e.target.value }
                                : p,
                            ),
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Short Summary
                    </label>
                    <input
                      type="text"
                      value={selectedProject.summary}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === selectedProject.id ? { ...p, summary: e.target.value } : p,
                          ),
                        )
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Description
                    </label>
                    <textarea
                      rows={4}
                      value={selectedProject.description}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((p) =>
                            p.id === selectedProject.id
                              ? { ...p, description: e.target.value }
                              : p,
                          ),
                        )
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>

                  {/* Project Photographs Manager */}
                  <div className="space-y-3 pt-4 border-t border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-[#13161C]">
                          Project Photographs ({selectedProject.galleryImages.length})
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Drag cards or use Move Up / Move Down to set the exact order for the
                          looping showcase, 3 preview thumbnails, and collage gallery.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={projectPhotoUploadRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => handleProjectPhotosUpload(e, selectedProject.id)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingArea === 'project'}
                          onClick={() => projectPhotoUploadRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#13161C] text-white text-xs font-medium hover:bg-[#1D212A] disabled:opacity-60"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#C8CFD9]" />
                          {uploadingArea === 'project' ? 'Uploading…' : 'Upload Photos'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openPicker('Add Photograph to Project', (url) =>
                              setProjects((prev) =>
                                prev.map((p) =>
                                  p.id === selectedProject.id
                                    ? {
                                        ...p,
                                        coverImageUrl: p.coverImageUrl || url,
                                        galleryImages: [...p.galleryImages, url],
                                      }
                                    : p,
                                ),
                              ),
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 bg-white text-[#13161C] text-xs font-medium hover:bg-slate-50"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          From Library
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                      {selectedProject.galleryImages.map((imgUrl, idx, arr) => {
                        const isCover = selectedProject.coverImageUrl === imgUrl;
                        const isDragging = draggedPhotoIdx === idx;
                        const isDropTarget =
                          dragOverPhotoIdx === idx &&
                          draggedPhotoIdx !== null &&
                          draggedPhotoIdx !== idx;
                        return (
                          <div
                            key={`${idx}-${imgUrl.slice(-28)}`}
                            draggable
                            onDragStart={(e) => {
                              setDraggedPhotoIdx(idx);
                              e.dataTransfer.effectAllowed = 'move';
                              e.dataTransfer.setData('text/plain', String(idx));
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = 'move';
                              if (dragOverPhotoIdx !== idx) {
                                setDragOverPhotoIdx(idx);
                              }
                            }}
                            onDragLeave={() => {
                              if (dragOverPhotoIdx === idx) {
                                setDragOverPhotoIdx(null);
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const fromIdx =
                                draggedPhotoIdx !== null
                                  ? draggedPhotoIdx
                                  : Number(e.dataTransfer.getData('text/plain'));
                              if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
                                moveProjectPhoto(selectedProject.id, fromIdx, idx);
                              }
                              setDraggedPhotoIdx(null);
                              setDragOverPhotoIdx(null);
                            }}
                            onDragEnd={() => {
                              setDraggedPhotoIdx(null);
                              setDragOverPhotoIdx(null);
                            }}
                            className={`rounded border overflow-hidden bg-slate-50 transition-all cursor-grab active:cursor-grabbing ${
                              isDropTarget
                                ? 'border-[#13161C] ring-2 ring-[#5E6775]/30'
                                : isDragging
                                  ? 'border-slate-300 opacity-50'
                                  : 'border-slate-200'
                            }`}
                          >
                            <div className="px-2.5 py-1.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2 text-[11px]">
                              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#13161C] tabular-nums whitespace-nowrap">
                                <GripVertical className="w-3.5 h-3.5 text-slate-400" />
                                #{String(idx + 1).padStart(2, '0')}
                                {idx < 3 && (
                                  <span className="font-sans font-normal text-slate-500">
                                    · Preview
                                  </span>
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setProjects((prev) =>
                                    prev.map((p) =>
                                      p.id === selectedProject.id
                                        ? { ...p, coverImageUrl: imgUrl }
                                        : p,
                                    ),
                                  )
                                }
                                className={`font-medium truncate whitespace-nowrap ${
                                  isCover ? 'text-[#4A5260]' : 'text-slate-500 hover:text-[#13161C]'
                                }`}
                              >
                                {isCover ? 'Cover Photo' : 'Set as Cover'}
                              </button>
                            </div>

                            <div className="aspect-[4/3] bg-[#0C0E12] p-1">
                              <ResilientImage
                                src={imgUrl}
                                alt={`Project photo ${idx + 1}`}
                                className="w-full h-full object-contain pointer-events-none"
                              />
                            </div>

                            <div className="p-2 flex items-center justify-between gap-1 text-[11px] bg-white border-t border-slate-200">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() =>
                                    moveProjectPhoto(selectedProject.id, idx, idx - 1)
                                  }
                                  className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded border border-slate-200 text-slate-700 hover:border-[#5E6775] hover:text-[#13161C] disabled:opacity-35 disabled:hover:border-slate-200 whitespace-nowrap shrink-0"
                                  aria-label={`Move photo ${idx + 1} up`}
                                  title="Move Up"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                  <span>Move Up</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === arr.length - 1}
                                  onClick={() =>
                                    moveProjectPhoto(selectedProject.id, idx, idx + 1)
                                  }
                                  className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded border border-slate-200 text-slate-700 hover:border-[#5E6775] hover:text-[#13161C] disabled:opacity-35 disabled:hover:border-slate-200 whitespace-nowrap shrink-0"
                                  aria-label={`Move photo ${idx + 1} down`}
                                  title="Move Down"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                  <span>Move Down</span>
                                </button>
                              </div>

                              {selectedProject.galleryImages.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProjects((prev) =>
                                      prev.map((p) => {
                                        if (p.id !== selectedProject.id) return p;
                                        const remaining = p.galleryImages.filter(
                                          (_, i) => i !== idx,
                                        );
                                        return {
                                          ...p,
                                          galleryImages: remaining,
                                          coverImageUrl:
                                            p.coverImageUrl === imgUrl
                                              ? remaining[0] || p.coverImageUrl
                                              : p.coverImageUrl,
                                        };
                                      }),
                                    )
                                  }
                                  className="p-1 text-slate-400 hover:text-red-600"
                                  aria-label={`Remove photo ${idx + 1}`}
                                  title="Remove photo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4B. INSTAGRAM FEED SETTINGS */}
          {activeTab === 'instagram' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#13161C]">
                      Instagram Feed Configuration
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Connect your Silverstar Instagram handle and manage feed posts displayed on
                      the Homepage.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#13161C]">
                    <input
                      type="checkbox"
                      checked={draftSite.instagramFeed.enabled}
                      onChange={(e) =>
                        updateInstagramFeed((ig) => ({ ...ig, enabled: e.target.checked }))
                      }
                    />
                    Enable Instagram Feed on Homepage
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Instagram Account Handle
                    </label>
                    <input
                      type="text"
                      value={draftSite.instagramFeed.accountHandle}
                      onChange={(e) =>
                        updateInstagramFeed((ig) => ({ ...ig, accountHandle: e.target.value }))
                      }
                      placeholder="@silverstarltd"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Instagram Profile URL
                    </label>
                    <input
                      type="url"
                      value={draftSite.instagramFeed.profileUrl}
                      onChange={(e) =>
                        updateInstagramFeed((ig) => ({ ...ig, profileUrl: e.target.value }))
                      }
                      placeholder="https://www.instagram.com/silverstarltd/"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={draftSite.instagramFeed.sectionHeading}
                      onChange={(e) =>
                        updateInstagramFeed((ig) => ({ ...ig, sectionHeading: e.target.value }))
                      }
                      placeholder="On Site & Studio Feed"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Section Subheading
                    </label>
                    <input
                      type="text"
                      value={draftSite.instagramFeed.sectionSubheading}
                      onChange={(e) =>
                        updateInstagramFeed((ig) => ({
                          ...ig,
                          sectionSubheading: e.target.value,
                        }))
                      }
                      placeholder="Architectural progress, material finishes, and completed spaces across Kigali."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-semibold text-[#13161C]">
                        Live Instagram Feed Connection (Primary Source)
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Once an Embed URL or Graph API Token is entered below, the public Homepage
                        renders your live Instagram feed automatically instead of the fallback
                        photos.
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[#4A5260]">
                      Active Source:{' '}
                      {(draftSite.instagramFeed.embedUrl || '').trim()
                        ? 'Live Embed Widget'
                        : (draftSite.instagramFeed.accessToken || '').trim()
                          ? 'Live Instagram Graph API'
                          : 'Fallback Curated Posts'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        External Widget / Embed URL (Priority Live Feed)
                      </label>
                      <input
                        type="url"
                        value={draftSite.instagramFeed.embedUrl || ''}
                        onChange={(e) =>
                          updateInstagramFeed((ig) => ({ ...ig, embedUrl: e.target.value }))
                        }
                        placeholder="https://www.instagram.com/silverstarltd/ or widget embed URL"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        Supports third-party feed embeds (Behold, SnapWidget, Elfsight) or an HTTPS
                        Instagram profile/post URL.
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Instagram Graph API Token (Optional Live Feed)
                      </label>
                      <input
                        type="password"
                        value={draftSite.instagramFeed.accessToken || ''}
                        onChange={(e) =>
                          updateInstagramFeed((ig) => ({ ...ig, accessToken: e.target.value }))
                        }
                        placeholder="Optional live Instagram access token"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded font-mono"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        Used automatically if no Embed URL is set; falls back to curated posts if
                        empty or unavailable.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fallback / Curated Instagram Feed Posts Manager */}
              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#13161C]">
                      Fallback / Curated Feed Posts ({draftSite.instagramFeed.posts.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {(draftSite.instagramFeed.embedUrl || '').trim() ||
                      (draftSite.instagramFeed.accessToken || '').trim()
                        ? 'Standby fallback only: a live Instagram embed URL or API token is currently active on the Homepage.'
                        : 'Displayed on the Homepage while no live Instagram Embed URL or API Token is active.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={instagramPostUploadRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleInstagramPhotosUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingArea === 'instagram'}
                      onClick={() => instagramPostUploadRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#13161C] text-white text-xs font-semibold hover:bg-[#1D212A] disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#C8CFD9]" />
                      {uploadingArea === 'instagram' ? 'Uploading…' : 'Upload Photos'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openPicker('Select Photo for New Instagram Post', (url) =>
                          updateInstagramFeed((ig) => ({
                            ...ig,
                            posts: [
                              {
                                id: `ig-${Date.now()}`,
                                imageUrl: url,
                                caption: 'New project highlight from Silverstar Ltd Kigali.',
                                postUrl:
                                  ig.profileUrl || 'https://www.instagram.com/silverstarltd/',
                                publishedAt: new Date().toISOString().slice(0, 10),
                              },
                              ...ig.posts,
                            ],
                          })),
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-slate-300 bg-white text-[#13161C] text-xs font-semibold hover:bg-slate-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add from Library
                    </button>
                  </div>
                </div>

                {draftSite.instagramFeed.posts.length === 0 ? (
                  <div className="p-8 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
                    <p className="text-xs text-slate-600">
                      No curated Instagram posts yet. Upload photos or select from the Media
                      Library to populate your feed grid.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {draftSite.instagramFeed.posts.map((post, idx, arr) => {
                      const isDragging = draggedIgIdx === idx;
                      const isDropTarget =
                        dragOverIgIdx === idx && draggedIgIdx !== null && draggedIgIdx !== idx;
                      return (
                        <div
                          key={post.id}
                          draggable
                          onDragStart={(e) => {
                            setDraggedIgIdx(idx);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', String(idx));
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (dragOverIgIdx !== idx) setDragOverIgIdx(idx);
                          }}
                          onDragLeave={() => {
                            if (dragOverIgIdx === idx) setDragOverIgIdx(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const fromIdx =
                              draggedIgIdx !== null
                                ? draggedIgIdx
                                : Number(e.dataTransfer.getData('text/plain'));
                            if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
                              moveInstagramPost(fromIdx, idx);
                            }
                            setDraggedIgIdx(null);
                            setDragOverIgIdx(null);
                          }}
                          onDragEnd={() => {
                            setDraggedIgIdx(null);
                            setDragOverIgIdx(null);
                          }}
                          className={`rounded-lg border bg-slate-50 overflow-hidden transition-all cursor-grab active:cursor-grabbing ${
                            isDropTarget
                              ? 'border-[#13161C] ring-2 ring-[#5E6775]/30'
                              : isDragging
                                ? 'border-slate-300 opacity-50'
                                : 'border-slate-200'
                          }`}
                        >
                          <div className="px-3 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#13161C] tabular-nums">
                              <GripVertical className="w-3.5 h-3.5 text-slate-400" />
                              Post #{String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveInstagramPost(idx, idx - 1)}
                                className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded border border-slate-200 text-[11px] text-slate-700 hover:border-[#5E6775] disabled:opacity-35 whitespace-nowrap"
                                aria-label={`Move post ${idx + 1} up`}
                              >
                                <ArrowUp className="w-3 h-3" />
                                <span>Move Up</span>
                              </button>
                              <button
                                type="button"
                                disabled={idx === arr.length - 1}
                                onClick={() => moveInstagramPost(idx, idx + 1)}
                                className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded border border-slate-200 text-[11px] text-slate-700 hover:border-[#5E6775] disabled:opacity-35 whitespace-nowrap"
                                aria-label={`Move post ${idx + 1} down`}
                              >
                                <ArrowDown className="w-3 h-3" />
                                <span>Move Down</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateInstagramFeed((ig) => ({
                                    ...ig,
                                    posts: ig.posts.filter((p) => p.id !== post.id),
                                  }))
                                }
                                className="p-1 text-slate-400 hover:text-red-600"
                                aria-label={`Remove post ${idx + 1}`}
                                title="Remove post"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="p-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                            <div className="sm:col-span-4 space-y-2">
                              <div className="aspect-square rounded overflow-hidden border border-slate-200 bg-[#0C0E12]">
                                <ResilientImage
                                  src={post.imageUrl}
                                  alt={`Instagram post ${idx + 1}`}
                                  className="w-full h-full object-cover pointer-events-none"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  openPicker(`Replace Photo for Post #${idx + 1}`, (url) =>
                                    updateInstagramFeed((ig) => ({
                                      ...ig,
                                      posts: ig.posts.map((p) =>
                                        p.id === post.id ? { ...p, imageUrl: url } : p,
                                      ),
                                    })),
                                  )
                                }
                                className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white text-[11px] font-medium text-[#13161C] hover:bg-slate-100"
                              >
                                Change Image
                              </button>
                            </div>

                            <div className="sm:col-span-8 space-y-2.5">
                              <div>
                                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                  Caption
                                </label>
                                <textarea
                                  rows={3}
                                  value={post.caption}
                                  onChange={(e) =>
                                    updateInstagramFeed((ig) => ({
                                      ...ig,
                                      posts: ig.posts.map((p) =>
                                        p.id === post.id ? { ...p, caption: e.target.value } : p,
                                      ),
                                    }))
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                                  placeholder="Write Instagram post caption..."
                                />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                    Post URL
                                  </label>
                                  <input
                                    type="url"
                                    value={post.postUrl}
                                    onChange={(e) =>
                                      updateInstagramFeed((ig) => ({
                                        ...ig,
                                        posts: ig.posts.map((p) =>
                                          p.id === post.id ? { ...p, postUrl: e.target.value } : p,
                                        ),
                                      }))
                                    }
                                    placeholder="https://www.instagram.com/p/..."
                                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                    Post Date
                                  </label>
                                  <input
                                    type="date"
                                    value={post.publishedAt || ''}
                                    onChange={(e) =>
                                      updateInstagramFeed((ig) => ({
                                        ...ig,
                                        posts: ig.posts.map((p) =>
                                          p.id === post.id
                                            ? { ...p, publishedAt: e.target.value }
                                            : p,
                                        ),
                                      }))
                                    }
                                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. COMPANY & SERVICES */}
          {activeTab === 'company' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-5">
                <h2 className="font-display text-lg font-semibold text-[#13161C]">
                  Company Identity, Logo & About Us
                </h2>

                <div className="p-4 rounded bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="rounded-lg bg-white border border-slate-200 px-4 py-3 shadow-xs shrink-0 flex items-center justify-center">
                      <img
                        src={draftSite.company.logoUrl || OFFICIAL_SILVERSTAR_LOGO_URL}
                        alt={draftSite.company.name}
                        className="h-20 sm:h-24 w-auto max-w-[180px] object-contain shrink-0"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#13161C]">Corporate Logo</div>
                      <div className="text-[11px] text-slate-500">
                        Displays the official Silverstar Ltd logo or an uploaded corporate logo file.
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      ref={logoUploadRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingArea === 'logo'}
                      onClick={() => logoUploadRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#13161C] text-white text-xs font-medium disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#C8CFD9]" />
                      {uploadingArea === 'logo' ? 'Uploading…' : 'Upload Logo'}
                    </button>
                    {draftSite.company.logoUrl &&
                      draftSite.company.logoUrl !== OFFICIAL_SILVERSTAR_LOGO_URL && (
                        <button
                          type="button"
                          onClick={() =>
                            updateCompany((c) => ({ ...c, logoUrl: OFFICIAL_SILVERSTAR_LOGO_URL }))
                          }
                          className="px-3 py-2 rounded border border-slate-300 text-xs font-medium"
                        >
                          Restore Official Logo
                        </button>
                      )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={draftSite.company.name}
                      onChange={(e) => updateCompany((c) => ({ ...c, name: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={draftSite.company.tagline}
                      onChange={(e) => updateCompany((c) => ({ ...c, tagline: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Company Background Narrative
                  </label>
                  <textarea
                    rows={3}
                    value={draftSite.company.backgroundStory}
                    onChange={(e) =>
                      updateCompany((c) => ({ ...c, backgroundStory: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Mission</label>
                    <textarea
                      rows={3}
                      value={draftSite.company.mission}
                      onChange={(e) => updateCompany((c) => ({ ...c, mission: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Vision</label>
                    <textarea
                      rows={3}
                      value={draftSite.company.vision}
                      onChange={(e) => updateCompany((c) => ({ ...c, vision: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                    />
                  </div>
                </div>
              </div>

              {/* Services Management */}
              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#13161C]">
                      Expertise & Services (#/services)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Edit service titles, photos, descriptions, and Key Deliverables displayed on
                      the public Expertise & Services page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddService}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#13161C] text-white text-xs font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Service
                  </button>
                </div>

                <div className="space-y-6">
                  {draftSite.services.map((srv, srvIdx, srvArr) => (
                    <div
                      key={srv.id}
                      className="p-5 rounded-lg border border-slate-200 bg-slate-50 space-y-4"
                    >
                      {/* Service Card Header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                          <input
                            type="text"
                            value={srv.orderLabel}
                            onChange={(e) =>
                              setServices((prev) =>
                                prev.map((s) =>
                                  s.id === srv.id ? { ...s, orderLabel: e.target.value } : s,
                                ),
                              )
                            }
                            aria-label="Service order label"
                            className="w-14 px-2 py-1.5 text-xs font-mono font-semibold text-center bg-white border border-slate-300 rounded"
                          />
                          <input
                            type="text"
                            value={srv.title}
                            onChange={(e) =>
                              setServices((prev) =>
                                prev.map((s) =>
                                  s.id === srv.id ? { ...s, title: e.target.value } : s,
                                ),
                              )
                            }
                            placeholder="Service title"
                            className="px-3 py-1.5 text-sm font-semibold bg-white border border-slate-300 rounded flex-1 min-w-[180px]"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={srvIdx === 0}
                            onClick={() =>
                              setServices((prev) => {
                                const next = [...prev];
                                if (srvIdx <= 0) return prev;
                                [next[srvIdx - 1], next[srvIdx]] = [next[srvIdx], next[srvIdx - 1]];
                                return next;
                              })
                            }
                            className="p-1.5 rounded border border-slate-300 bg-white text-slate-600 hover:text-[#13161C] disabled:opacity-40"
                            aria-label="Move service up"
                            title="Move service up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={srvIdx === srvArr.length - 1}
                            onClick={() =>
                              setServices((prev) => {
                                const next = [...prev];
                                if (srvIdx >= next.length - 1) return prev;
                                [next[srvIdx], next[srvIdx + 1]] = [next[srvIdx + 1], next[srvIdx]];
                                return next;
                              })
                            }
                            className="p-1.5 rounded border border-slate-300 bg-white text-slate-600 hover:text-[#13161C] disabled:opacity-40"
                            aria-label="Move service down"
                            title="Move service down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <label className="inline-flex items-center gap-1.5 text-xs font-medium px-2">
                            <input
                              type="checkbox"
                              checked={srv.published}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === srv.id ? { ...s, published: e.target.checked } : s,
                                  ),
                                )
                              }
                            />
                            Published
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setServices((prev) => prev.filter((s) => s.id !== srv.id));
                              notify('Removed service card from draft.');
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                            aria-label="Delete service"
                            title="Delete service"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Photo + Summaries */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        <div className="lg:col-span-4 space-y-2">
                          <label className="block text-xs font-medium text-slate-700">
                            Service Image
                          </label>
                          <div className="aspect-[4/3] rounded overflow-hidden border border-slate-200 bg-white">
                            <ResilientImage src={srv.imageUrl} alt={srv.title} />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              openPicker(`Choose Photo for ${srv.title || 'Service'}`, (url) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === srv.id ? { ...s, imageUrl: url } : s,
                                  ),
                                ),
                              )
                            }
                            className="w-full px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-[#13161C] hover:bg-slate-100"
                          >
                            Change / Upload Photo
                          </button>
                        </div>

                        <div className="lg:col-span-8 space-y-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Homepage Overview Summary
                            </label>
                            <textarea
                              rows={2}
                              value={srv.shortSummary}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === srv.id ? { ...s, shortSummary: e.target.value } : s,
                                  ),
                                )
                              }
                              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Expertise Page Description (#/services)
                            </label>
                            <textarea
                              rows={3}
                              value={srv.fullDescription}
                              onChange={(e) =>
                                setServices((prev) =>
                                  prev.map((s) =>
                                    s.id === srv.id
                                      ? { ...s, fullDescription: e.target.value }
                                      : s,
                                  ),
                                )
                              }
                              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Key Deliverables Editor */}
                      <div className="pt-3 border-t border-slate-200 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-semibold text-[#13161C]">
                            Key Deliverables ({srv.deliverables.length})
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setServices((prev) =>
                                prev.map((s) =>
                                  s.id === srv.id
                                    ? {
                                        ...s,
                                        deliverables: [
                                          ...s.deliverables,
                                          'New key deliverable item',
                                        ],
                                      }
                                    : s,
                                ),
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-xs font-semibold text-[#13161C] hover:border-[#5E6775]"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#4A5260]" />
                            Add Deliverable
                          </button>
                        </div>

                        {srv.deliverables.length === 0 ? (
                          <p className="text-xs text-slate-500 italic py-1">
                            No deliverable lines added yet. Click &ldquo;Add Deliverable&rdquo; to
                            add one.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {srv.deliverables.map((deliv, delivIdx) => (
                              <div
                                key={`${srv.id}-deliv-${delivIdx}`}
                                className="flex items-center gap-2"
                              >
                                <span className="font-mono text-[11px] text-slate-400 w-5 text-right tabular-nums shrink-0">
                                  {String(delivIdx + 1).padStart(2, '0')}
                                </span>
                                <input
                                  type="text"
                                  value={deliv}
                                  onChange={(e) =>
                                    setServices((prev) =>
                                      prev.map((s) =>
                                        s.id === srv.id
                                          ? {
                                              ...s,
                                              deliverables: s.deliverables.map((d, i) =>
                                                i === delivIdx ? e.target.value : d,
                                              ),
                                            }
                                          : s,
                                      ),
                                    )
                                  }
                                  placeholder="Deliverable line item"
                                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded"
                                />
                                <button
                                  type="button"
                                  disabled={delivIdx === 0}
                                  onClick={() =>
                                    setServices((prev) =>
                                      prev.map((s) => {
                                        if (s.id !== srv.id || delivIdx <= 0) return s;
                                        const list = [...s.deliverables];
                                        [list[delivIdx - 1], list[delivIdx]] = [
                                          list[delivIdx],
                                          list[delivIdx - 1],
                                        ];
                                        return { ...s, deliverables: list };
                                      }),
                                    )
                                  }
                                  className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 hover:text-[#13161C] disabled:opacity-40"
                                  aria-label={`Move deliverable ${delivIdx + 1} up`}
                                  title="Move up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={delivIdx === srv.deliverables.length - 1}
                                  onClick={() =>
                                    setServices((prev) =>
                                      prev.map((s) => {
                                        if (
                                          s.id !== srv.id ||
                                          delivIdx >= s.deliverables.length - 1
                                        ) {
                                          return s;
                                        }
                                        const list = [...s.deliverables];
                                        [list[delivIdx], list[delivIdx + 1]] = [
                                          list[delivIdx + 1],
                                          list[delivIdx],
                                        ];
                                        return { ...s, deliverables: list };
                                      }),
                                    )
                                  }
                                  className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 hover:text-[#13161C] disabled:opacity-40"
                                  aria-label={`Move deliverable ${delivIdx + 1} down`}
                                  title="Move down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setServices((prev) =>
                                      prev.map((s) =>
                                        s.id === srv.id
                                          ? {
                                              ...s,
                                              deliverables: s.deliverables.filter(
                                                (_, i) => i !== delivIdx,
                                              ),
                                            }
                                          : s,
                                      ),
                                    )
                                  }
                                  className="p-1.5 text-slate-400 hover:text-red-600"
                                  aria-label={`Remove deliverable ${delivIdx + 1}`}
                                  title="Remove deliverable"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. CONTACT DETAILS */}
          {activeTab === 'contact' && (
            <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-5 max-w-3xl">
              <h2 className="font-display text-lg font-semibold text-[#13161C]">
                Kigali Office & Contact Settings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Office Name
                  </label>
                  <input
                    type="text"
                    value={draftSite.contact.officeName}
                    onChange={(e) =>
                      updateContact((c) => ({ ...c, officeName: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={draftSite.contact.streetAddress}
                    onChange={(e) =>
                      updateContact((c) => ({ ...c, streetAddress: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    District / City
                  </label>
                  <input
                    type="text"
                    value={draftSite.contact.districtCity}
                    onChange={(e) =>
                      updateContact((c) => ({ ...c, districtCity: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={draftSite.contact.country}
                    onChange={(e) => updateContact((c) => ({ ...c, country: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={draftSite.contact.phone}
                    onChange={(e) => updateContact((c) => ({ ...c, phone: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={draftSite.contact.email}
                    onChange={(e) => updateContact((c) => ({ ...c, email: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Office Hours
                </label>
                <input
                  type="text"
                  value={draftSite.contact.officeHours}
                  onChange={(e) => updateContact((c) => ({ ...c, officeHours: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
            </div>
          )}

          {/* 7. MEDIA LIBRARY */}
          {activeTab === 'media' && (
            <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#13161C]">
                    Website Images & Media Library
                  </h2>
                  <p className="text-xs text-slate-500">
                    Upload local construction or property photographs for immediate use across pages
                    and projects.
                  </p>
                </div>
                <input
                  ref={mediaUploadRef}
                  type="file"
                  accept="image/*"
                  onChange={handleDirectMediaUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingArea === 'media'}
                  onClick={() => mediaUploadRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#13161C] text-white text-xs font-semibold hover:bg-[#1D212A] disabled:opacity-60"
                >
                  <Upload className="w-4 h-4 text-[#C8CFD9]" />
                  {uploadingArea === 'media' ? 'Uploading…' : 'Upload New Image'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {cmsState.mediaLibrary.map((asset) => (
                  <div
                    key={asset.id}
                    className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50"
                  >
                    <div className="aspect-[4/3]">
                      <ResilientImage src={asset.url} alt={asset.name} />
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#13161C] truncate">
                          {asset.name}
                        </div>
                        <div className="text-[11px] text-slate-500">{asset.category}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMediaAsset(asset.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                        aria-label="Delete media asset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. VISITOR ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#13161C]">
                Submitted Contact Enquiries
              </h2>
              {cmsState.enquiries.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No enquiries received yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {cmsState.enquiries.map((enq) => (
                    <div key={enq.id} className="py-4 flex flex-col sm:flex-row justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-[#13161C]">{enq.fullName}</span>
                          <span>·</span>
                          <span>{enq.email}</span>
                          <span>·</span>
                          <span className="tabular-nums">{enq.phone}</span>
                          <span>·</span>
                          <span
                            className={
                              enq.status === 'New' ? 'text-[#4A5260] font-semibold' : 'text-slate-500'
                            }
                          >
                            {enq.status}
                          </span>
                        </div>
                        <div className="text-sm font-medium text-[#13161C]">{enq.subject}</div>
                        <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                          {enq.message}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleEnquiryStatus(enq.id)}
                          className="px-3 py-1.5 rounded border border-slate-300 text-xs font-medium hover:bg-slate-50"
                        >
                          {enq.status === 'New' ? 'Mark Reviewed' : 'Reopen'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(enq.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600"
                          aria-label="Delete enquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <MediaPickerModal
        isOpen={pickerState.open}
        title={pickerState.title}
        onClose={() => setPickerState((s) => ({ ...s, open: false }))}
        onSelect={pickerState.onSelect}
      />
    </div>
  );
};
