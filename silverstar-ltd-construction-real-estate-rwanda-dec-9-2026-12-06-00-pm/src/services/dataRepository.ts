import { INITIAL_CMS_STATE } from '../data/seedData';
import { isAuthorizedWebAdmin, isSupabaseConfigured, supabase } from './supabaseAuth';
import { migrateSnapshotDataUrlsToStorage } from '../utils/imageUpload';
import type {
  CMSDatabaseState,
  EnquirySubmission,
  ProjectCategory,
  ProjectItem,
  SiteSnapshot,
} from '../types/cms';

export const SITE_CMS_TABLE = 'site_cms_state';
export const SITE_CMS_ROW_ID = 'silverstar_live';
export const SITE_CMS_COLUMN = 'published_data';

function normalizeProjectCategory(
  category: string,
  status?: string,
): ProjectCategory {
  if (category === 'Ongoing' || category === 'Completed' || category === 'Real Estate') {
    return category;
  }
  if (status === 'Completed') return 'Completed';
  if (category === 'Residential' || status === 'Upcoming') return 'Real Estate';
  return 'Ongoing';
}

function isSiteSnapshotLike(val: unknown): val is SiteSnapshot {
  if (!val || typeof val !== 'object') return false;
  const obj = val as Record<string, unknown>;
  return Boolean(obj.company && obj.home && Array.isArray(obj.projects));
}

export function normalizeSiteSnapshot(rawSnapshot: unknown): SiteSnapshot | null {
  if (!rawSnapshot || typeof rawSnapshot !== 'object') return null;

  const candidateObj = rawSnapshot as Record<string, unknown>;
  const extracted = isSiteSnapshotLike(candidateObj)
    ? candidateObj
    : isSiteSnapshotLike(candidateObj.published)
      ? (candidateObj.published as SiteSnapshot)
      : null;

  if (!extracted) return null;

  const snap = structuredClone(extracted) as SiteSnapshot;
  const legacySnap = snap as unknown as Record<string, unknown>;
  delete legacySnap.buildings3D;
  delete legacySnap.viewerBuildings;

  if (!Array.isArray(snap.home.heroSlides)) {
    snap.home.heroSlides = snap.home.heroImageUrl
      ? [
          {
            id: 'hero-slide-migrated-1',
            imageUrl: snap.home.heroImageUrl,
            title: 'Kigali Urban Architecture',
            caption: '',
          },
        ]
      : structuredClone(INITIAL_CMS_STATE.published.home.heroSlides);
  }

  if (Array.isArray(snap.projects)) {
    snap.projects = snap.projects.map((p: ProjectItem) => ({
      ...p,
      category: normalizeProjectCategory(p.category, p.status),
    }));
  }

  if (!snap.instagramFeed || !Array.isArray(snap.instagramFeed.posts)) {
    snap.instagramFeed = structuredClone(INITIAL_CMS_STATE.published.instagramFeed);
  }

  if (!snap.lastPublishedAt) {
    snap.lastPublishedAt = new Date().toISOString();
  }

  return snap;
}

function sanitizePublishedSnapshot(snapshot: SiteSnapshot): SiteSnapshot {
  return {
    company: structuredClone(snapshot.company),
    home: structuredClone(snapshot.home),
    services: structuredClone(snapshot.services),
    projects: structuredClone(snapshot.projects),
    pages: structuredClone(snapshot.pages),
    contact: structuredClone(snapshot.contact),
    instagramFeed: structuredClone(snapshot.instagramFeed),
    lastPublishedAt: snapshot.lastPublishedAt || new Date().toISOString(),
  };
}

function isMissingColumnError(errorMessage: string, columnName?: string): boolean {
  const lower = errorMessage.toLowerCase();
  const isColumnIssue =
    lower.includes('column') &&
    (lower.includes('does not exist') ||
      lower.includes('could not find') ||
      lower.includes('schema cache'));
  if (!isColumnIssue) return false;
  if (!columnName) return true;
  return lower.includes(columnName.toLowerCase());
}

/**
 * Data Repository Abstraction Layer
 * -----------------------------------------------------------------------------
 * Persists published Silverstar Ltd CMS snapshots to Supabase (`site_cms_state`,
 * row `silverstar_live`) for global public visibility, while maintaining
 * localStorage and in-memory fallback for resilience and draft editing.
 */

const STORAGE_KEY = 'silverstar_ltd_cms_v1';

export interface SupabaseLoadResult {
  snapshot: SiteSnapshot | null;
  error?: string;
}

export interface SupabaseSaveResult {
  ok: boolean;
  error?: string;
  migratedSnapshot?: SiteSnapshot;
  migratedUrlMap?: Map<string, string>;
  migratedCount?: number;
}

export interface SilverstarDataRepository {
  loadState(): CMSDatabaseState;
  saveState(state: CMSDatabaseState): void;
  resetState(): CMSDatabaseState;
  appendEnquiry(enquiry: EnquirySubmission): CMSDatabaseState;
  loadPublishedFromSupabase(): Promise<SupabaseLoadResult>;
  savePublishedToSupabase(snapshot: SiteSnapshot): Promise<SupabaseSaveResult>;
}

class HybridCmsRepository implements SilverstarDataRepository {
  private memoryFallback: CMSDatabaseState | null = null;
  private hasUpdatedAtColumn: boolean | null = null;

  loadState(): CMSDatabaseState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = structuredClone(INITIAL_CMS_STATE);
        this.saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as CMSDatabaseState;
      const normalizedPublished = normalizeSiteSnapshot(parsed.published);
      const normalizedDraft = normalizeSiteSnapshot(parsed.draft);
      if (!normalizedPublished || !normalizedDraft) {
        return structuredClone(INITIAL_CMS_STATE);
      }
      return {
        ...parsed,
        published: normalizedPublished,
        draft: normalizedDraft,
        mediaLibrary: Array.isArray(parsed.mediaLibrary)
          ? parsed.mediaLibrary
          : structuredClone(INITIAL_CMS_STATE.mediaLibrary),
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        hasUnpublishedChanges: Boolean(parsed.hasUnpublishedChanges),
      };
    } catch {
      if (this.memoryFallback) {
        return this.memoryFallback;
      }
      return structuredClone(INITIAL_CMS_STATE);
    }
  }

  saveState(state: CMSDatabaseState): void {
    this.memoryFallback = state;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // If localStorage quota is exceeded (e.g. large uploaded images), keep in memory for the current session.
    }
  }

  resetState(): CMSDatabaseState {
    const fresh = structuredClone(INITIAL_CMS_STATE);
    this.memoryFallback = fresh;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore storage errors
    }
    return fresh;
  }

  appendEnquiry(enquiry: EnquirySubmission): CMSDatabaseState {
    const current = this.loadState();
    const updated: CMSDatabaseState = {
      ...current,
      enquiries: [enquiry, ...current.enquiries],
    };
    this.saveState(updated);
    return updated;
  }

  async loadPublishedFromSupabase(): Promise<SupabaseLoadResult> {
    if (!isSupabaseConfigured || !supabase) {
      return { snapshot: null };
    }

    try {
      const { data, error } = await supabase
        .from(SITE_CMS_TABLE)
        .select(`id, ${SITE_CMS_COLUMN}`)
        .eq('id', SITE_CMS_ROW_ID)
        .maybeSingle();

      if (error) {
        return { snapshot: null, error: error.message };
      }

      if (!data || typeof data !== 'object') {
        return { snapshot: null };
      }

      const row = data as Record<string, unknown>;
      const snapshot = normalizeSiteSnapshot(row[SITE_CMS_COLUMN]);
      return { snapshot };
    } catch (err) {
      return {
        snapshot: null,
        error: err instanceof Error ? err.message : 'Failed to load published content from Supabase.',
      };
    }
  }

  private async upsertPublishedDataRow(
    payload: SiteSnapshot,
    includeUpdatedAt: boolean,
  ): Promise<{ ok: boolean; error?: string }> {
    if (!supabase) {
      return { ok: false, error: 'Supabase client is not initialized.' };
    }

    const row: Record<string, unknown> = {
      id: SITE_CMS_ROW_ID,
      [SITE_CMS_COLUMN]: payload,
    };

    if (includeUpdatedAt) {
      row.updated_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from(SITE_CMS_TABLE)
      .upsert(row, { onConflict: 'id' });

    if (error) {
      return { ok: false, error: error.message };
    }

    this.hasUpdatedAtColumn = includeUpdatedAt;
    return { ok: true };
  }

  async savePublishedToSupabase(snapshot: SiteSnapshot): Promise<SupabaseSaveResult> {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        error: 'Supabase is not configured in this environment.',
      };
    }

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !isAuthorizedWebAdmin(userData.user)) {
        return {
          ok: false,
          error:
            'Authorization required: please sign in as adminweb@silverstar.com or a web_admin account to publish live.',
        };
      }

      const cleanSnapshot = sanitizePublishedSnapshot(snapshot);
      const migrationResult = await migrateSnapshotDataUrlsToStorage(cleanSnapshot);

      if (migrationResult.error) {
        return {
          ok: false,
          error: migrationResult.error,
          migratedSnapshot: migrationResult.snapshot,
          migratedUrlMap: migrationResult.migratedUrlMap,
          migratedCount: migrationResult.migratedCount,
        };
      }

      const storageReadySnapshot = migrationResult.snapshot;

      // Safety guard: ensure zero inline data:image Base64 strings enter site_cms_state
      if (JSON.stringify(storageReadySnapshot).includes('data:image/')) {
        return {
          ok: false,
          error:
            'Inline Base64 image data could not be migrated to Supabase Storage bucket "cms-media". Please verify the public "cms-media" bucket exists and retry.',
          migratedSnapshot: storageReadySnapshot,
          migratedUrlMap: migrationResult.migratedUrlMap,
          migratedCount: migrationResult.migratedCount,
        };
      }

      let includeUpdatedAt = this.hasUpdatedAtColumn !== false;
      let result = await this.upsertPublishedDataRow(storageReadySnapshot, includeUpdatedAt);

      if (!result.ok && result.error && includeUpdatedAt && isMissingColumnError(result.error, 'updated_at')) {
        includeUpdatedAt = false;
        this.hasUpdatedAtColumn = false;
        result = await this.upsertPublishedDataRow(storageReadySnapshot, false);
      }

      if (!result.ok) {
        return {
          ok: false,
          error: result.error || 'Unable to save published site data to Supabase.',
          migratedSnapshot: storageReadySnapshot,
          migratedUrlMap: migrationResult.migratedUrlMap,
          migratedCount: migrationResult.migratedCount,
        };
      }

      return {
        ok: true,
        migratedSnapshot: storageReadySnapshot,
        migratedUrlMap: migrationResult.migratedUrlMap,
        migratedCount: migrationResult.migratedCount,
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Unexpected error while publishing to Supabase.',
      };
    }
  }
}

export const dataRepository: SilverstarDataRepository = new HybridCmsRepository();
