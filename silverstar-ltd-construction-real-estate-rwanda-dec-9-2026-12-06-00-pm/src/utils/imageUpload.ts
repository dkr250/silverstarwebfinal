import { isAuthorizedWebAdmin, isSupabaseConfigured, supabase } from '../services/supabaseAuth';
import type { SiteSnapshot } from '../types/cms';

export const CMS_MEDIA_BUCKET = 'cms-media';
export const DEFAULT_MAX_IMAGE_WIDTH = 1600;
export const DEFAULT_IMAGE_QUALITY = 0.82;

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB raw file guard

export function isDataImageUrl(value: unknown): value is string {
  return typeof value === 'string' && /^data:image\/[a-z0-9.+-]+;/i.test(value.trim());
}

function sanitizeStorageSegment(raw: string, fallback = 'image'): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}

function sanitizeFolderName(folder?: string): string {
  const cleaned = (folder || 'media')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'media';
}

export function formatCmsMediaBucketError(rawError?: string): string {
  const msg = (rawError || '').trim();
  const lower = msg.toLowerCase();

  if (
    lower.includes('bucket not found') ||
    lower.includes('not found') ||
    lower.includes('404')
  ) {
    return (
      `Supabase Storage bucket "${CMS_MEDIA_BUCKET}" was not found (${msg}). ` +
      `In your Supabase Dashboard, open Storage -> New bucket, name it "${CMS_MEDIA_BUCKET}", enable "Public bucket", and add a Storage policy allowing authenticated uploads.`
    );
  }

  if (
    lower.includes('row-level security') ||
    lower.includes('violates row-level security') ||
    lower.includes('permission') ||
    lower.includes('unauthorized') ||
    lower.includes('403')
  ) {
    return (
      `Upload to Supabase Storage bucket "${CMS_MEDIA_BUCKET}" was blocked by Storage permissions (${msg}). ` +
      `Ensure "${CMS_MEDIA_BUCKET}" exists as a Public bucket in Supabase Storage with an INSERT/UPDATE policy for authenticated administrators and public SELECT access.`
    );
  }

  return (
    `Failed to upload image to Supabase Storage bucket "${CMS_MEDIA_BUCKET}"` +
    `${msg ? `: ${msg}` : '.'} Verify that the public "${CMS_MEDIA_BUCKET}" bucket exists in Supabase Storage.`
  );
}

function canvasToCompressedBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<{ blob: Blob; contentType: string; extension: string }> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (webpBlob) => {
        if (webpBlob && webpBlob.type === 'image/webp') {
          resolve({ blob: webpBlob, contentType: 'image/webp', extension: 'webp' });
          return;
        }
        canvas.toBlob(
          (jpegBlob) => {
            if (!jpegBlob) {
              reject(new Error('Failed to encode compressed image.'));
              return;
            }
            resolve({ blob: jpegBlob, contentType: 'image/jpeg', extension: 'jpg' });
          },
          'image/jpeg',
          quality,
        );
      },
      'image/webp',
      quality,
    );
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to decode selected image.'));
    img.src = src;
  });
}

function assertSafeSvgText(svgText: string): void {
  const lower = svgText.toLowerCase();
  if (
    lower.includes('<script') ||
    lower.includes('javascript:') ||
    /\son[a-z]+\s*=/i.test(svgText)
  ) {
    throw new Error('SVG files containing executable scripts or inline event handlers are not allowed.');
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image data.'));
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result) {
        resolve(reader.result);
        return;
      }
      reject(new Error('Empty compressed image output.'));
    };
    reader.readAsDataURL(blob);
  });
}

/**
 * Compresses an image File client-side (max width/dimension 1600px, WebP/JPEG quality 0.82).
 */
export async function compressImageFileToBlob(
  file: File,
  maxDimension = DEFAULT_MAX_IMAGE_WIDTH,
  quality = DEFAULT_IMAGE_QUALITY,
): Promise<{ blob: Blob; contentType: string; extension: string }> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Selected image exceeds the 25 MB upload limit.');
  }

  const isSvg =
    file.type === 'image/svg+xml' || file.name.trim().toLowerCase().endsWith('.svg');
  if (isSvg) {
    const svgText = await file.text();
    assertSafeSvgText(svgText);
    return {
      blob: new Blob([svgText], { type: 'image/svg+xml' }),
      contentType: 'image/svg+xml',
      extension: 'svg',
    };
  }

  if (file.type && !file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP, or SVG) are supported.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight, 1));
    const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas context is unavailable for image compression.');
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    return await canvasToCompressedBlob(canvas, quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function decodeDataUrlToRawBlob(dataUrl: string): { blob: Blob; mime: string } {
  const match = /^data:(image\/[a-z0-9.+-]+)(?:;charset=[^;,]+)?(;base64)?,(.*)$/is.exec(
    dataUrl.trim(),
  );
  if (!match) {
    throw new Error('Invalid image Data URL.');
  }
  const mime = match[1].toLowerCase();
  const isBase64 = Boolean(match[2]);
  const payload = match[3] || '';

  if (isBase64) {
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { blob: new Blob([bytes], { type: mime }), mime };
  }

  const decodedText = decodeURIComponent(payload);
  return { blob: new Blob([decodedText], { type: mime }), mime };
}

async function compressDataUrlToBlob(
  dataUrl: string,
  maxDimension = DEFAULT_MAX_IMAGE_WIDTH,
  quality = DEFAULT_IMAGE_QUALITY,
): Promise<{ blob: Blob; contentType: string; extension: string }> {
  const { blob: rawBlob, mime } = decodeDataUrlToRawBlob(dataUrl);

  if (mime === 'image/svg+xml') {
    const svgText = await rawBlob.text();
    assertSafeSvgText(svgText);
    return {
      blob: new Blob([svgText], { type: 'image/svg+xml' }),
      contentType: 'image/svg+xml',
      extension: 'svg',
    };
  }

  try {
    const img = await loadImageElement(dataUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight, 1));
    const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      return await canvasToCompressedBlob(canvas, quality);
    }
  } catch {
    // Fallback to uploading raw decoded binary if canvas re-encoding is unavailable
  }

  const ext =
    mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : mime === 'image/gif' ? 'gif' : 'jpg';
  return { blob: rawBlob, contentType: mime, extension: ext };
}

async function uploadBlobToCmsMediaBucket(
  blob: Blob,
  contentType: string,
  extension: string,
  folder: string,
  filenameBase: string,
): Promise<string> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      `Supabase is not configured. Configure Supabase and create the public "${CMS_MEDIA_BUCKET}" Storage bucket to upload CMS images.`,
    );
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !isAuthorizedWebAdmin(userData.user)) {
    throw new Error(
      'Authorization required: please sign in as adminweb@silverstar.com or a web_admin account to upload images.',
    );
  }

  const safeFolder = sanitizeFolderName(folder);
  const safeBase = sanitizeStorageSegment(filenameBase);
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const storagePath = `${safeFolder}/${Date.now()}-${randomSuffix}-${safeBase}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(CMS_MEDIA_BUCKET)
    .upload(storagePath, blob, {
      contentType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(formatCmsMediaBucketError(uploadError.message));
  }

  const { data: publicUrlData } = supabase.storage
    .from(CMS_MEDIA_BUCKET)
    .getPublicUrl(storagePath);

  const publicUrl = publicUrlData?.publicUrl || '';
  if (!/^https?:\/\//i.test(publicUrl)) {
    throw new Error(
      `Uploaded file to "${CMS_MEDIA_BUCKET}", but could not resolve a valid public HTTPS URL.`,
    );
  }

  return publicUrl;
}

export interface UploadCmsImageOptions {
  folder?: string;
  maxDimension?: number;
  quality?: number;
}

/**
 * Compresses an image File client-side (max 1600px, quality 0.82) and uploads it
 * directly to the public `cms-media` Supabase Storage bucket, returning only the
 * public HTTPS URL. Never falls back to Base64 when Supabase is configured.
 */
export async function uploadImageFileToCmsStorage(
  file: File,
  options: UploadCmsImageOptions = {},
): Promise<string> {
  const {
    folder = 'media',
    maxDimension = DEFAULT_MAX_IMAGE_WIDTH,
    quality = DEFAULT_IMAGE_QUALITY,
  } = options;

  const { blob, contentType, extension } = await compressImageFileToBlob(
    file,
    maxDimension,
    quality,
  );

  // Pure offline prototype fallback only when Supabase credentials are not configured at all
  if (!isSupabaseConfigured || !supabase) {
    return await blobToDataUrl(blob);
  }

  return await uploadBlobToCmsMediaBucket(blob, contentType, extension, folder, file.name);
}

/**
 * Legacy helper retained for compatibility; uploads to `cms-media` whenever Supabase is configured.
 */
export async function readAndCompressImageFile(
  file: File,
  maxDimension = DEFAULT_MAX_IMAGE_WIDTH,
): Promise<string> {
  return await uploadImageFileToCmsStorage(file, {
    folder: 'media',
    maxDimension,
    quality: DEFAULT_IMAGE_QUALITY,
  });
}

export interface SnapshotMigrationResult {
  snapshot: SiteSnapshot;
  migratedUrlMap: Map<string, string>;
  migratedCount: number;
  error?: string;
}

/**
 * Scans a SiteSnapshot for any legacy `data:image/...` Base64 URLs, compresses & uploads
 * each unique image to the `cms-media` Supabase Storage bucket, and replaces them with
 * their public HTTPS URLs before saving `site_cms_state`.
 */
export async function migrateSnapshotDataUrlsToStorage(
  sourceSnapshot: SiteSnapshot,
): Promise<SnapshotMigrationResult> {
  const snapshot = structuredClone(sourceSnapshot);
  const urlMap = new Map<string, string>();
  const pendingTargets: {
    rawUrl: string;
    folder: string;
    nameHint: string;
    apply: (publicUrl: string) => void;
  }[] = [];

  const registerIfDataUrl = (
    value: unknown,
    folder: string,
    nameHint: string,
    apply: (publicUrl: string) => void,
  ) => {
    if (isDataImageUrl(value)) {
      pendingTargets.push({ rawUrl: value, folder, nameHint, apply });
    }
  };

  // 1. Collect known media fields with semantic Storage folders
  registerIfDataUrl(snapshot.company?.logoUrl, 'branding', 'company-logo', (u) => {
    snapshot.company.logoUrl = u;
  });
  registerIfDataUrl(snapshot.company?.aboutImageUrl, 'company', 'about-company', (u) => {
    snapshot.company.aboutImageUrl = u;
  });
  registerIfDataUrl(snapshot.home?.heroImageUrl, 'hero', 'hero-banner', (u) => {
    snapshot.home.heroImageUrl = u;
  });
  if (Array.isArray(snapshot.home?.heroSlides)) {
    snapshot.home.heroSlides.forEach((slide, idx) => {
      registerIfDataUrl(slide.imageUrl, 'hero', slide.title || `hero-slide-${idx + 1}`, (u) => {
        slide.imageUrl = u;
      });
    });
  }
  if (Array.isArray(snapshot.services)) {
    snapshot.services.forEach((srv, idx) => {
      registerIfDataUrl(srv.imageUrl, 'services', srv.title || `service-${idx + 1}`, (u) => {
        srv.imageUrl = u;
      });
    });
  }
  if (Array.isArray(snapshot.projects)) {
    snapshot.projects.forEach((proj, pIdx) => {
      const slugHint = proj.slug || proj.title || `project-${pIdx + 1}`;
      registerIfDataUrl(proj.coverImageUrl, 'projects', `${slugHint}-cover`, (u) => {
        proj.coverImageUrl = u;
      });
      if (Array.isArray(proj.galleryImages)) {
        proj.galleryImages.forEach((imgUrl, gIdx) => {
          registerIfDataUrl(imgUrl, 'projects', `${slugHint}-photo-${gIdx + 1}`, (u) => {
            proj.galleryImages[gIdx] = u;
          });
        });
      }
    });
  }
  if (Array.isArray(snapshot.pages)) {
    snapshot.pages.forEach((pg, pgIdx) => {
      const pageHint = pg.slug || pg.title || `page-${pgIdx + 1}`;
      if (Array.isArray(pg.blocks)) {
        pg.blocks.forEach((blk, bIdx) => {
          registerIfDataUrl(blk.imageUrl, 'pages', `${pageHint}-block-${bIdx + 1}`, (u) => {
            blk.imageUrl = u;
          });
        });
      }
    });
  }
  if (Array.isArray(snapshot.instagramFeed?.posts)) {
    snapshot.instagramFeed.posts.forEach((post, idx) => {
      registerIfDataUrl(post.imageUrl, 'instagram', `instagram-post-${idx + 1}`, (u) => {
        post.imageUrl = u;
      });
    });
  }

  // 2. Fallback recursive scan over any other fields in snapshot
  const scanRecursive = (node: unknown, pathKey = 'migrated') => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item, idx) => {
        if (isDataImageUrl(item)) {
          pendingTargets.push({
            rawUrl: item,
            folder: 'migrated',
            nameHint: `${pathKey}-${idx + 1}`,
            apply: (u) => {
              node[idx] = u;
            },
          });
        } else {
          scanRecursive(item, pathKey);
        }
      });
      return;
    }

    const record = node as Record<string, unknown>;
    for (const [key, val] of Object.entries(record)) {
      if (isDataImageUrl(val)) {
        pendingTargets.push({
          rawUrl: val,
          folder: 'migrated',
          nameHint: key,
          apply: (u) => {
            record[key] = u;
          },
        });
      } else if (val && typeof val === 'object') {
        scanRecursive(val, key);
      }
    }
  };

  if (pendingTargets.length === 0) {
    scanRecursive(snapshot);
  }

  // Deduplicate unique Base64 strings before uploading
  const uniqueUploads = new Map<string, { folder: string; nameHint: string }>();
  for (const target of pendingTargets) {
    if (!uniqueUploads.has(target.rawUrl)) {
      uniqueUploads.set(target.rawUrl, {
        folder: target.folder,
        nameHint: target.nameHint,
      });
    }
  }

  try {
    const entries = Array.from(uniqueUploads.entries());
    const CONCURRENCY = 3;
    for (let i = 0; i < entries.length; i += CONCURRENCY) {
      const batch = entries.slice(i, i + CONCURRENCY);
      const uploadedUrls = await Promise.all(
        batch.map(async ([rawUrl, meta]) => {
          const { blob, contentType, extension } = await compressDataUrlToBlob(
            rawUrl,
            DEFAULT_MAX_IMAGE_WIDTH,
            DEFAULT_IMAGE_QUALITY,
          );
          const publicUrl = await uploadBlobToCmsMediaBucket(
            blob,
            contentType,
            extension,
            meta.folder,
            meta.nameHint,
          );
          return [rawUrl, publicUrl] as const;
        }),
      );
      for (const [rawUrl, publicUrl] of uploadedUrls) {
        urlMap.set(rawUrl, publicUrl);
      }
    }

    // Apply mapped URLs across all collected fields
    for (const target of pendingTargets) {
      const replacement = urlMap.get(target.rawUrl);
      if (replacement) {
        target.apply(replacement);
      }
    }

    // Also run a final recursive sweep with urlMap + catch any missed fields
    const missedTargets: { rawUrl: string; apply: (u: string) => void }[] = [];
    const sweepAndVerify = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) {
        node.forEach((item, idx) => {
          if (isDataImageUrl(item)) {
            const cached = urlMap.get(item);
            if (cached) {
              node[idx] = cached;
            } else {
              missedTargets.push({
                rawUrl: item,
                apply: (u) => {
                  node[idx] = u;
                },
              });
            }
          } else {
            sweepAndVerify(item);
          }
        });
        return;
      }
      const record = node as Record<string, unknown>;
      for (const [key, val] of Object.entries(record)) {
        if (isDataImageUrl(val)) {
          const cached = urlMap.get(val);
          if (cached) {
            record[key] = cached;
          } else {
            missedTargets.push({
              rawUrl: val,
              apply: (u) => {
                record[key] = u;
              },
            });
          }
        } else if (val && typeof val === 'object') {
          sweepAndVerify(val);
        }
      }
    };

    sweepAndVerify(snapshot);
    for (const missed of missedTargets) {
      let replacement = urlMap.get(missed.rawUrl);
      if (!replacement) {
        const { blob, contentType, extension } = await compressDataUrlToBlob(
          missed.rawUrl,
          DEFAULT_MAX_IMAGE_WIDTH,
          DEFAULT_IMAGE_QUALITY,
        );
        replacement = await uploadBlobToCmsMediaBucket(
          blob,
          contentType,
          extension,
          'migrated',
          'asset',
        );
        urlMap.set(missed.rawUrl, replacement);
      }
      missed.apply(replacement);
    }

    return {
      snapshot,
      migratedUrlMap: urlMap,
      migratedCount: urlMap.size,
    };
  } catch (err) {
    return {
      snapshot,
      migratedUrlMap: urlMap,
      migratedCount: urlMap.size,
      error:
        err instanceof Error
          ? err.message
          : formatCmsMediaBucketError('Failed to migrate inline Base64 images to Storage.'),
    };
  }
}
