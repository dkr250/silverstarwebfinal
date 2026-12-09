import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

export const AUTHORIZED_ADMIN_EMAIL = 'adminweb@silverstar.com';
export const AUTHORIZED_ADMIN_ROLE = 'web_admin';

function readValidHttpUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().replace(/\/$/, '');
    }
  } catch {
    return null;
  }
  return null;
}

const supabaseUrl = readValidHttpUrl(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

function extractRoleStrings(metadata: Record<string, unknown> | undefined): string[] {
  if (!metadata) return [];
  const collected: string[] = [];
  if (typeof metadata.role === 'string') {
    collected.push(metadata.role.trim().toLowerCase());
  }
  if (Array.isArray(metadata.roles)) {
    for (const item of metadata.roles) {
      if (typeof item === 'string') {
        collected.push(item.trim().toLowerCase());
      }
    }
  }
  return collected;
}

/**
 * Authorizes Supabase users whose email is adminweb@silverstar.com
 * or who hold the "web_admin" role in app_metadata or user_metadata.
 */
export function isAuthorizedWebAdmin(user: User | null | undefined): boolean {
  if (!user) return false;
  const normalizedEmail = (user.email ?? '').trim().toLowerCase();
  if (normalizedEmail === AUTHORIZED_ADMIN_EMAIL) {
    return true;
  }
  const appRoles = extractRoleStrings(user.app_metadata as Record<string, unknown> | undefined);
  const userRoles = extractRoleStrings(user.user_metadata as Record<string, unknown> | undefined);
  return (
    appRoles.includes(AUTHORIZED_ADMIN_ROLE) || userRoles.includes(AUTHORIZED_ADMIN_ROLE)
  );
}

export const SPMS_PORTAL_URL = 'https://glittering-tarsier-b74ddf.netlify.app/';

export function getSpmsPortalUrl(): string {
  return SPMS_PORTAL_URL;
}

export function buildSpmsPortalLoginUrl(): string {
  return SPMS_PORTAL_URL;
}

