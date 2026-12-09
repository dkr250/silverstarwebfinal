import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Instagram, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ResilientImage } from './ResilientImage';
import { ARCHITECTURAL_EASE, Reveal } from './MotionPrimitives';
import type { InstagramFeedSettings, InstagramPost } from '../types/cms';

interface InstagramFeedSectionProps {
  feed: InstagramFeedSettings;
}

function sanitizeHttpUrl(rawUrl: string | undefined, fallbackUrl: string): string {
  if (!rawUrl) return fallbackUrl;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallbackUrl;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallbackUrl;
  }
  return fallbackUrl;
}

export const InstagramFeedSection: React.FC<InstagramFeedSectionProps> = ({ feed }) => {
  const [livePosts, setLivePosts] = useState<InstagramPost[] | null>(null);
  const [selectedPostIdx, setSelectedPostIdx] = useState<number | null>(null);

  const normalizedHandle = useMemo(() => {
    const raw = (feed.accountHandle || '').trim();
    if (!raw) return '@silverstarltd';
    return raw.startsWith('@') ? raw : `@${raw}`;
  }, [feed.accountHandle]);

  const handleSlug = normalizedHandle.replace(/^@/, '') || 'silverstarltd';
  const defaultProfileUrl = `https://www.instagram.com/${encodeURIComponent(handleSlug)}/`;
  const safeProfileUrl = sanitizeHttpUrl(feed.profileUrl, defaultProfileUrl);
  const safeEmbedUrl = useMemo(() => {
    const raw = (feed.embedUrl || '').trim();
    if (!raw) return '';
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:') return '';
      const host = parsed.hostname.toLowerCase();
      if (host === 'instagram.com' || host === 'www.instagram.com') {
        const cleanPath = parsed.pathname.replace(/\/+$/, '');
        if (cleanPath && !cleanPath.endsWith('/embed') && !cleanPath.endsWith('/embed/captioned')) {
          parsed.pathname = `${cleanPath}/embed`;
        }
      }
      return parsed.toString();
    } catch {
      return '';
    }
  }, [feed.embedUrl]);

  useEffect(() => {
    const token = (feed.accessToken || '').trim();
    if (!feed.enabled || safeEmbedUrl || !token) {
      setLivePosts(null);
      return;
    }

    const controller = new AbortController();
    const endpoint = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=6&access_token=${encodeURIComponent(token)}`;

    fetch(endpoint, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json || !Array.isArray(json.data)) return;
        const mapped: InstagramPost[] = json.data
          .filter(
            (item: Record<string, unknown>) =>
              typeof item.media_url === 'string' || typeof item.thumbnail_url === 'string',
          )
          .slice(0, 12)
          .map((item: Record<string, unknown>, index: number) => ({
            id: typeof item.id === 'string' ? item.id : `ig-live-${index}`,
            imageUrl:
              item.media_type === 'VIDEO' && typeof item.thumbnail_url === 'string'
                ? item.thumbnail_url
                : String(item.media_url || item.thumbnail_url || ''),
            caption: typeof item.caption === 'string' ? item.caption : '',
            postUrl:
              typeof item.permalink === 'string' ? item.permalink : safeProfileUrl,
            publishedAt:
              typeof item.timestamp === 'string' ? item.timestamp.slice(0, 10) : undefined,
          }))
          .filter((p: InstagramPost) => Boolean(p.imageUrl));

        if (mapped.length > 0) {
          setLivePosts(mapped);
        }
      })
      .catch(() => {
        // Fallback silently to curated posts configured in the Admin Dashboard
      });

    return () => controller.abort();
  }, [feed.enabled, feed.accessToken, safeEmbedUrl, safeProfileUrl]);

  const posts = livePosts && livePosts.length > 0 ? livePosts : feed.posts || [];

  useEffect(() => {
    if (selectedPostIdx === null || posts.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPostIdx(null);
      } else if (e.key === 'ArrowLeft') {
        setSelectedPostIdx((prev) =>
          prev === null ? null : (prev - 1 + posts.length) % posts.length,
        );
      } else if (e.key === 'ArrowRight') {
        setSelectedPostIdx((prev) => (prev === null ? null : (prev + 1) % posts.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPostIdx, posts.length]);

  if (!feed?.enabled) return null;

  const activePost =
    selectedPostIdx !== null && posts[selectedPostIdx] ? posts[selectedPostIdx] : null;

  return (
    <section
      className="py-18 lg:py-24 bg-[#F5F6F8] border-t border-[#DCE0E7]"
      aria-label="Instagram architectural feed"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5E6775]">
              <Instagram className="w-3.5 h-3.5" />
              <span>{normalizedHandle}</span>
            </div>
            <h2
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#13161C]"
              style={{ textWrap: 'balance' }}
            >
              {feed.sectionHeading || 'On Site & Studio Feed'}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5260]">
              {feed.sectionSubheading ||
                'Architectural progress, material finishes, and completed spaces across Kigali.'}
            </p>
          </div>

          <a
            href={safeProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-[#DCE0E7] bg-white text-xs font-semibold text-[#13161C] hover:border-[#8E97A6] hover:bg-[#ECEEF2] transition-colors whitespace-nowrap shrink-0"
          >
            <Instagram className="w-3.5 h-3.5 text-[#4A5260]" />
            <span>Follow {normalizedHandle}</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#8E97A6]" />
          </a>
        </Reveal>

        {safeEmbedUrl ? (
          <Reveal className="rounded-lg overflow-hidden border border-[#DCE0E7] bg-white shadow-sm">
            <iframe
              src={safeEmbedUrl}
              title={`${normalizedHandle} live Instagram feed`}
              className="w-full h-[520px] sm:h-[560px] border-0 bg-white"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allow="encrypted-media"
            />
          </Reveal>
        ) : posts.length === 0 ? (
          <div className="rounded-lg border border-[#DCE0E7] bg-white p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-[#13161C]">
              Follow {normalizedHandle} on Instagram
            </p>
            <p className="text-sm text-[#4A5260] max-w-md mx-auto">
              View our latest construction updates, site tours, and finished residences directly on
              Instagram.
            </p>
            <a
              href={safeProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded charcoal-metallic-btn text-xs font-semibold"
            >
              Open Instagram Profile
              <ExternalLink className="w-3.5 h-3.5 text-[#C8CFD9]" />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {posts.map((post, idx) => (
              <Reveal key={post.id} delay={idx * 0.04}>
                <button
                  type="button"
                  onClick={() => setSelectedPostIdx(idx)}
                  className="group relative aspect-square w-full rounded-lg overflow-hidden border border-[#DCE0E7] bg-[#0C0E12] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E6775] hover:border-[#8E97A6] transition-colors"
                  aria-label={`Preview Instagram post ${idx + 1} from ${normalizedHandle}`}
                >
                  <ResilientImage
                    src={post.imageUrl}
                    alt={post.caption || `${normalizedHandle} post ${idx + 1}`}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    fallbackTitle={normalizedHandle}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E12]/90 via-[#0C0E12]/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-3 flex flex-col justify-between">
                    <div className="flex justify-end">
                      <span className="p-1.5 rounded-full bg-[#13161C]/85 border border-white/20 text-[#E4E8EE]">
                        <Instagram className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="space-y-1">
                      {post.caption && (
                        <p className="text-[11px] leading-snug text-white line-clamp-2">
                          {post.caption}
                        </p>
                      )}
                      <span className="inline-block text-[10px] font-semibold text-[#D7DCE4]">
                        View post
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Post Preview Modal */}
      <AnimatePresence>
        {activePost && selectedPostIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#0C0E12]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`Instagram post preview from ${normalizedHandle}`}
            onClick={() => setSelectedPostIdx(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
              className="bg-white rounded-lg overflow-hidden border border-[#DCE0E7] max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="md:col-span-7 relative bg-[#0C0E12] aspect-square md:aspect-auto md:min-h-[420px] flex items-center justify-center overflow-hidden">
                <motion.div
                  key={activePost.id}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <ResilientImage
                    src={activePost.imageUrl}
                    alt={activePost.caption || `${normalizedHandle} Instagram post`}
                    className="w-full h-full max-h-[75vh] object-contain"
                    fallbackTitle={normalizedHandle}
                  />
                </motion.div>
                {posts.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedPostIdx((selectedPostIdx - 1 + posts.length) % posts.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#13161C]/85 border border-white/20 text-white hover:bg-white hover:text-[#13161C] transition-colors"
                      aria-label="Previous Instagram post"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPostIdx((selectedPostIdx + 1) % posts.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#13161C]/85 border border-white/20 text-white hover:bg-white hover:text-[#13161C] transition-colors"
                      aria-label="Next Instagram post"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="md:col-span-5 p-6 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#DCE0E7]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#13161C]">
                      <Instagram className="w-4 h-4 text-[#5E6775]" />
                      <span>{normalizedHandle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPostIdx(null)}
                      className="p-1.5 rounded text-[#7D8695] hover:text-[#13161C] transition-colors"
                      aria-label="Close post preview"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {activePost.publishedAt && (
                    <div className="text-[11px] font-mono text-[#7D8695] tabular-nums">
                      {activePost.publishedAt}
                    </div>
                  )}

                  <p className="text-sm text-[#2A303C] leading-relaxed">
                    {activePost.caption || `Latest highlight from ${normalizedHandle}.`}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#DCE0E7] flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[#7D8695] tabular-nums">
                    {String(selectedPostIdx + 1).padStart(2, '0')} /{' '}
                    {String(posts.length).padStart(2, '0')}
                  </span>
                  <a
                    href={sanitizeHttpUrl(activePost.postUrl, safeProfileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded charcoal-metallic-btn text-xs font-semibold whitespace-nowrap"
                  >
                    <span>View on Instagram</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#C8CFD9]" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
