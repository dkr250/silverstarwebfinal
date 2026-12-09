import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { dataRepository } from '../services/dataRepository';
import {
  isAuthorizedWebAdmin,
  isSupabaseConfigured,
  supabase,
} from '../services/supabaseAuth';
import type {
  CMSDatabaseState,
  CompanyInfo,
  ContactInfo,
  CustomPage,
  EnquirySubmission,
  HomeContent,
  InstagramFeedSettings,
  MediaAsset,
  ProjectItem,
  ServiceItem,
  SiteSnapshot,
} from '../types/cms';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  unauthorized?: boolean;
}

export interface PublishResult {
  ok: boolean;
  savedToSupabase: boolean;
  savedToLocalStorage: boolean;
  message: string;
  error?: string;
}

interface SiteDataContextValue {
  cmsState: CMSDatabaseState;
  /** Snapshot rendered on the public website (switches to draft when isPreviewMode is true). */
  publicSite: SiteSnapshot;
  /** Draft snapshot edited inside the Admin Dashboard. */
  draftSite: SiteSnapshot;
  isPreviewMode: boolean;
  setPreviewMode: (enabled: boolean) => void;
  // Supabase Admin Authentication
  authLoading: boolean;
  sessionUser: User | null;
  isAuthenticated: boolean;
  isUnauthorizedSession: boolean;
  isSupabaseReady: boolean;
  isPublishing: boolean;
  isSyncingPublished: boolean;
  lastPublishResult: PublishResult | null;
  loginWithPassword: (email: string, password: string) => Promise<AuthActionResult>;
  sendMagicLink: (email: string) => Promise<AuthActionResult>;
  logoutAdmin: () => Promise<void>;
  // Draft mutations
  updateCompany: (updater: (prev: CompanyInfo) => CompanyInfo) => void;
  updateHome: (updater: (prev: HomeContent) => HomeContent) => void;
  updateContact: (updater: (prev: ContactInfo) => ContactInfo) => void;
  updateInstagramFeed: (updater: (prev: InstagramFeedSettings) => InstagramFeedSettings) => void;
  setServices: (updater: (prev: ServiceItem[]) => ServiceItem[]) => void;
  setProjects: (updater: (prev: ProjectItem[]) => ProjectItem[]) => void;
  setPages: (updater: (prev: CustomPage[]) => CustomPage[]) => void;
  // Media & Enquiries
  addMediaAsset: (asset: MediaAsset) => void;
  removeMediaAsset: (id: string) => void;
  submitEnquiry: (payload: Omit<EnquirySubmission, 'id' | 'submittedAt' | 'status'>) => void;
  toggleEnquiryStatus: (id: string) => void;
  deleteEnquiry: (id: string) => void;
  // Publish & Sync workflow
  publishChanges: () => Promise<PublishResult>;
  refreshPublishedState: (force?: boolean) => Promise<void>;
  discardDraftChanges: () => void;
  resetAllToDefaults: () => void;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

const REMOTE_SYNC_THROTTLE_MS = 5000;

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [cmsState, setCmsState] = useState<CMSDatabaseState>(() => dataRepository.loadState());
  const [isPreviewMode, setPreviewMode] = useState<boolean>(false);
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(() => isSupabaseConfigured);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [isSyncingPublished, setIsSyncingPublished] = useState<boolean>(() => isSupabaseConfigured);
  const [lastPublishResult, setLastPublishResult] = useState<PublishResult | null>(null);

  const cmsStateRef = useRef<CMSDatabaseState>(cmsState);
  cmsStateRef.current = cmsState;

  const isPublishingRef = useRef<boolean>(false);
  const lastRemoteSyncAtRef = useRef<number>(0);

  const refreshPublishedState = useCallback(async (force = false) => {
    if (!isSupabaseConfigured) {
      setIsSyncingPublished(false);
      return;
    }

    const now = Date.now();
    if (!force && now - lastRemoteSyncAtRef.current < REMOTE_SYNC_THROTTLE_MS) {
      return;
    }
    lastRemoteSyncAtRef.current = now;

    setIsSyncingPublished(true);
    try {
      const { snapshot } = await dataRepository.loadPublishedFromSupabase();
      if (snapshot) {
        setCmsState((prev) => {
          const next: CMSDatabaseState = {
            ...prev,
            published: snapshot,
            draft: prev.hasUnpublishedChanges ? prev.draft : structuredClone(snapshot),
          };
          dataRepository.saveState(next);
          return next;
        });
      }
    } finally {
      setIsSyncingPublished(false);
    }
  }, []);

  useEffect(() => {
    refreshPublishedState(true);

    const handleFocus = () => {
      refreshPublishedState(false);
    };
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshPublishedState]);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setAuthLoading(false);
      setSessionUser(null);
      return;
    }

    let active = true;

    const verifySession = async () => {
      try {
        const { data } = await client.auth.getSession();
        if (!active) return;
        if (data.session) {
          const { data: userData, error } = await client.auth.getUser();
          if (!active) return;
          setSessionUser(!error && userData.user ? userData.user : null);
        } else {
          setSessionUser(null);
        }
      } catch {
        if (active) setSessionUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    verifySession();

    const { data: subscriptionData } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setSessionUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscriptionData.subscription.unsubscribe();
    };
  }, []);

  const isAuthenticated = useMemo(
    () => Boolean(sessionUser && isAuthorizedWebAdmin(sessionUser)),
    [sessionUser],
  );

  const isUnauthorizedSession = useMemo(
    () => Boolean(sessionUser && !isAuthorizedWebAdmin(sessionUser)),
    [sessionUser],
  );

  const commitState = useCallback(
    (updater: (prev: CMSDatabaseState) => CMSDatabaseState) => {
      if (!isAuthenticated) return;
      setCmsState((prev) => {
        const next = updater(prev);
        dataRepository.saveState(next);
        return next;
      });
    },
    [isAuthenticated],
  );

  const updateDraft = useCallback(
    (updater: (draft: SiteSnapshot) => SiteSnapshot) => {
      commitState((prev) => ({
        ...prev,
        draft: updater(prev.draft),
        hasUnpublishedChanges: true,
      }));
    },
    [commitState],
  );

  const updateCompany = useCallback(
    (updater: (prev: CompanyInfo) => CompanyInfo) => {
      updateDraft((draft) => ({ ...draft, company: updater(draft.company) }));
    },
    [updateDraft],
  );

  const updateHome = useCallback(
    (updater: (prev: HomeContent) => HomeContent) => {
      updateDraft((draft) => ({ ...draft, home: updater(draft.home) }));
    },
    [updateDraft],
  );

  const updateContact = useCallback(
    (updater: (prev: ContactInfo) => ContactInfo) => {
      updateDraft((draft) => ({ ...draft, contact: updater(draft.contact) }));
    },
    [updateDraft],
  );

  const updateInstagramFeed = useCallback(
    (updater: (prev: InstagramFeedSettings) => InstagramFeedSettings) => {
      updateDraft((draft) => ({ ...draft, instagramFeed: updater(draft.instagramFeed) }));
    },
    [updateDraft],
  );

  const setServices = useCallback(
    (updater: (prev: ServiceItem[]) => ServiceItem[]) => {
      updateDraft((draft) => ({ ...draft, services: updater(draft.services) }));
    },
    [updateDraft],
  );

  const setProjects = useCallback(
    (updater: (prev: ProjectItem[]) => ProjectItem[]) => {
      updateDraft((draft) => ({ ...draft, projects: updater(draft.projects) }));
    },
    [updateDraft],
  );

  const setPages = useCallback(
    (updater: (prev: CustomPage[]) => CustomPage[]) => {
      updateDraft((draft) => ({ ...draft, pages: updater(draft.pages) }));
    },
    [updateDraft],
  );

  const addMediaAsset = useCallback(
    (asset: MediaAsset) => {
      commitState((prev) => ({
        ...prev,
        mediaLibrary: [asset, ...prev.mediaLibrary],
      }));
    },
    [commitState],
  );

  const removeMediaAsset = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        mediaLibrary: prev.mediaLibrary.filter((m) => m.id !== id),
      }));
    },
    [commitState],
  );

  const submitEnquiry = useCallback(
    (payload: Omit<EnquirySubmission, 'id' | 'submittedAt' | 'status'>) => {
      const entry: EnquirySubmission = {
        ...payload,
        id: `enq-${Date.now()}`,
        submittedAt: new Date().toISOString(),
        status: 'New',
      };
      const updated = dataRepository.appendEnquiry(entry);
      setCmsState(updated);
    },
    [],
  );

  const toggleEnquiryStatus = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.map((e) =>
          e.id === id ? { ...e, status: e.status === 'New' ? 'Reviewed' : 'New' } : e,
        ),
      }));
    },
    [commitState],
  );

  const deleteEnquiry = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.filter((e) => e.id !== id),
      }));
    },
    [commitState],
  );

  const publishChanges = useCallback(async (): Promise<PublishResult> => {
    if (!isAuthenticated) {
      const denied: PublishResult = {
        ok: false,
        savedToSupabase: false,
        savedToLocalStorage: false,
        error: 'Not authorized to publish changes.',
        message: 'Sign in as web_admin or adminweb@silverstar.com to publish changes.',
      };
      setLastPublishResult(denied);
      return denied;
    }

    if (isPublishingRef.current) {
      return {
        ok: false,
        savedToSupabase: false,
        savedToLocalStorage: false,
        message: 'A publish operation is already in progress.',
      };
    }

    isPublishingRef.current = true;
    setIsPublishing(true);

    try {
      const publishedCopy = structuredClone(cmsStateRef.current.draft);
      publishedCopy.lastPublishedAt = new Date().toISOString();

      if (!isSupabaseConfigured) {
        setCmsState((prev) => {
          const next: CMSDatabaseState = {
            ...prev,
            published: publishedCopy,
            draft: structuredClone(publishedCopy),
            hasUnpublishedChanges: false,
          };
          dataRepository.saveState(next);
          return next;
        });
        setPreviewMode(false);
        const localOnlyResult: PublishResult = {
          ok: true,
          savedToSupabase: false,
          savedToLocalStorage: true,
          message:
            'Changes saved to browser local storage. Configure Supabase credentials to sync across all visitors.',
        };
        setLastPublishResult(localOnlyResult);
        return localOnlyResult;
      }

      const remoteResult = await dataRepository.savePublishedToSupabase(publishedCopy);
      const urlMap = remoteResult.migratedUrlMap;

      const applyMigratedMediaLibrary = (items: MediaAsset[]): MediaAsset[] => {
        if (!urlMap || urlMap.size === 0) return items;
        return items.map((asset) => {
          const replacement = urlMap.get(asset.url);
          return replacement ? { ...asset, url: replacement } : asset;
        });
      };

      if (!remoteResult.ok) {
        // Persist any partially migrated storage URLs in draft/mediaLibrary without pushing Base64 into published state
        setCmsState((prev) => {
          const next: CMSDatabaseState = {
            ...prev,
            draft: remoteResult.migratedSnapshot
              ? structuredClone(remoteResult.migratedSnapshot)
              : prev.draft,
            mediaLibrary: applyMigratedMediaLibrary(prev.mediaLibrary),
            hasUnpublishedChanges: true,
          };
          dataRepository.saveState(next);
          return next;
        });
        const errorResult: PublishResult = {
          ok: false,
          savedToSupabase: false,
          savedToLocalStorage: false,
          error: remoteResult.error,
          message: `Failed to publish to Supabase: ${remoteResult.error || 'Unknown error.'}`,
        };
        setLastPublishResult(errorResult);
        return errorResult;
      }

      const finalSnapshot = remoteResult.migratedSnapshot || publishedCopy;
      lastRemoteSyncAtRef.current = Date.now();
      setCmsState((prev) => {
        const next: CMSDatabaseState = {
          ...prev,
          published: finalSnapshot,
          draft: structuredClone(finalSnapshot),
          mediaLibrary: applyMigratedMediaLibrary(prev.mediaLibrary),
          hasUnpublishedChanges: false,
        };
        dataRepository.saveState(next);
        return next;
      });
      setPreviewMode(false);

      const migratedNote =
        remoteResult.migratedCount && remoteResult.migratedCount > 0
          ? ` (${remoteResult.migratedCount} inline ${remoteResult.migratedCount === 1 ? 'image' : 'images'} migrated to cms-media)`
          : '';

      const successResult: PublishResult = {
        ok: true,
        savedToSupabase: true,
        savedToLocalStorage: true,
        message: `All draft changes published to Supabase (site_cms_state)${migratedNote} and local storage for all visitors.`,
      };
      setLastPublishResult(successResult);
      return successResult;
    } finally {
      isPublishingRef.current = false;
      setIsPublishing(false);
    }
  }, [isAuthenticated]);

  const discardDraftChanges = useCallback(() => {
    if (!isAuthenticated) return;
    commitState((prev) => ({
      ...prev,
      draft: structuredClone(prev.published),
      hasUnpublishedChanges: false,
    }));
    setPreviewMode(false);
  }, [commitState, isAuthenticated]);

  const resetAllToDefaults = useCallback(() => {
    if (!isAuthenticated) return;
    const fresh = dataRepository.resetState();
    setCmsState(fresh);
    setPreviewMode(false);
  }, [isAuthenticated]);

  const loginWithPassword = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase Auth is not configured in this environment. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable sign-in.',
        };
      }

      const trimmedEmail = email.trim();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error || !data.user) {
        return {
          ok: false,
          error: error?.message || 'Unable to verify credentials with Supabase Auth.',
        };
      }

      if (!isAuthorizedWebAdmin(data.user)) {
        await supabase.auth.signOut();
        setSessionUser(null);
        return {
          ok: false,
          unauthorized: true,
          error:
            'Access restricted: only adminweb@silverstar.com or accounts assigned the web_admin role may access the Website CMS.',
        };
      }

      setSessionUser(data.user);
      return { ok: true };
    },
    [],
  );

  const sendMagicLink = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return {
        ok: false,
        error:
          'Supabase Auth is not configured in this environment. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable email sign-in.',
      };
    }

    const redirectTo = `${window.location.origin}/#/admin`;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: false,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const logoutAdmin = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSessionUser(null);
    setPreviewMode(false);
  }, []);

  const publicSite = useMemo(
    () => (isPreviewMode && isAuthenticated ? cmsState.draft : cmsState.published),
    [isPreviewMode, isAuthenticated, cmsState.draft, cmsState.published],
  );

  const value: SiteDataContextValue = {
    cmsState,
    publicSite,
    draftSite: cmsState.draft,
    isPreviewMode: isPreviewMode && isAuthenticated,
    setPreviewMode,
    authLoading,
    sessionUser,
    isAuthenticated,
    isUnauthorizedSession,
    isSupabaseReady: isSupabaseConfigured,
    isPublishing,
    isSyncingPublished,
    lastPublishResult,
    loginWithPassword,
    sendMagicLink,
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
    submitEnquiry,
    toggleEnquiryStatus,
    deleteEnquiry,
    publishChanges,
    refreshPublishedState,
    discardDraftChanges,
    resetAllToDefaults,
  };

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
