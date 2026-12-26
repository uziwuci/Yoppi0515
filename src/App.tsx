import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AlbumMetaMap,
  CardPreviewTarget,
  Lang,
  ThemeMode,
  WishItem,
  WishSkin,
} from './types';
import { COPY } from './data/i18n';
import { ALBUMS } from './data/albums';
import {
  BIRTHDAY_UTC_MS,
  computeCountdown,
  detectInitialLang,
  isMilestoneCount,
  isPreviewParamActive,
} from './utils/time';
import {
  ApiHttpError,
  EMPTY_ALBUM_META,
  createWish,
  fetchAlbumMeta,
  fetchStats,
  fetchWishes,
  getLikedWishIds,
  likeWish,
  markWishLiked,
  postCandle,
  reportPageVisit,
  subscribeLocalPreviewMode,
} from './utils/api';
import { PreviewBanner } from './components/PreviewBanner';
import { Header } from './components/Header';
import { HeroCountdown } from './components/HeroCountdown';
import type { HeroCanvasHandle } from './components/HeroCanvas';
import { DiscographyShowcase } from './components/DiscographyShowcase';
import { DailySongCard } from './components/DailySongCard';
import { MusicTimeline } from './components/MusicTimeline';
import { RevealSection } from './components/RevealSection';
import { EditorialDivider } from './components/EditorialChrome';
import { WishWall } from './components/WishWall';
import { WriteWishModal } from './components/WriteWishModal';
import { RandomWishModal } from './components/RandomWishModal';
import { CommemorativeCardModal } from './components/CommemorativeCardModal';
import { ToastNotice } from './components/ToastNotice';
import { Footer } from './components/Footer';
import { SoundToggle } from './components/SoundToggle';

const WISH_PAGE_SIZE = 12;

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'fluctus';
    try {
      const saved = window.localStorage.getItem('yoppi0515_theme');
      return saved === 'valigia' ? 'valigia' : 'fluctus';
    } catch {
      return 'fluctus';
    }
  });

  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [previewActive, setPreviewActive] = useState<boolean>(() => isPreviewParamActive());
  const [previewTargetMs, setPreviewTargetMs] = useState<number>(() => Date.now() + 5000);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [isLocalPreview, setIsLocalPreview] = useState(false);
  const [candles, setCandles] = useState(0);
  const [wishesCount, setWishesCount] = useState(0);
  const [lighting, setLighting] = useState(false);
  const [albumMeta, setAlbumMeta] = useState<AlbumMetaMap>(EMPTY_ALBUM_META);

  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [selectedSkin, setSelectedSkin] = useState<WishSkin | 'all'>('all');
  const [wishPage, setWishPage] = useState(1);
  const [hasMoreWishes, setHasMoreWishes] = useState(false);
  const [loadingWishes, setLoadingWishes] = useState(true);
  const [loadingMoreWishes, setLoadingMoreWishes] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<number>>(() =>
    typeof window !== 'undefined' ? getLikedWishIds() : new Set(),
  );

  const [writeOpen, setWriteOpen] = useState(false);
  const [submittingWish, setSubmittingWish] = useState(false);
  const [randomWish, setRandomWish] = useState<WishItem | null>(null);
  const [cardModal, setCardModal] = useState<{
    target: CardPreviewTarget;
    overrideMessage?: string;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const canvasRef = useRef<HeroCanvasHandle | null>(null);

  const t = COPY[lang];

  const activeTargetMs = previewActive ? previewTargetMs : BIRTHDAY_UTC_MS;
  const countdown = computeCountdown(activeTargetMs, nowMs);
  const isCelebration = countdown.completed;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  // Subscribe to Local Preview fallback indicator
  useEffect(() => subscribeLocalPreviewMode(setIsLocalPreview), []);

  // Silent once-per-load visit reporting (public homepage only)
  useEffect(() => {
    reportPageVisit();
  }, []);

  // Load dynamic official album artwork & Apple Music links once
  useEffect(() => {
    let active = true;
    void fetchAlbumMeta().then((meta) => {
      if (active) setAlbumMeta(meta);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('yoppi0515_theme', theme);
    } catch {
      // Ignore storage errors in sandboxed contexts
    }
  }, [theme]);

  // Sync language & document title
  useEffect(() => {
    document.documentElement.setAttribute('lang', lang === 'ja' ? 'ja' : 'zh-CN');
    document.title = t.metaTitle;
    try {
      window.localStorage.setItem('yoppi0515_lang', lang);
    } catch {
      // Ignore storage errors in sandboxed contexts
    }
  }, [lang, t.metaTitle]);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Countdown tick (250ms cadence ensures smooth transition on zero)
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  // Fetch site stats initially and silently poll every 15s while visible
  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStats(previewActive && isCelebration);
      setCandles(data.candles);
      setWishesCount(data.wishes_count);
    } catch {
      // Silent retry on next interval
    }
  }, [previewActive, isCelebration]);

  useEffect(() => {
    void loadStats();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadStats();
      }
    }, 15000);
    return () => window.clearInterval(interval);
  }, [loadStats]);

  // Load wishes list
  const loadWishes = useCallback(
    async (skin: WishSkin | 'all', page: number, append: boolean, unlockedFlag: boolean) => {
      if (append) {
        setLoadingMoreWishes(true);
      } else {
        setLoadingWishes(true);
      }
      try {
        const res = await fetchWishes({
          skin,
          page,
          limit: WISH_PAGE_SIZE,
          preview: unlockedFlag,
        });
        setHasMoreWishes(res.has_more);
        setWishPage(res.page);
        if (skin === 'all') {
          setWishesCount(res.total);
        }
        setWishes((prev) => (append ? [...prev, ...res.wishes] : res.wishes));
      } catch {
        // Leave existing UI state intact
      } finally {
        setLoadingWishes(false);
        setLoadingMoreWishes(false);
      }
    },
    [],
  );

  // Initial load, skin change, and celebration/preview unseal refresh
  useEffect(() => {
    void loadWishes(selectedSkin, 1, false, previewActive && isCelebration);
  }, [selectedSkin, previewActive, isCelebration, loadWishes]);

  const handleSelectTheme = (nextTheme: ThemeMode) => {
    if (nextTheme === theme) return;
    setTheme(nextTheme);
    const album = ALBUMS.find((a) => a.id === nextTheme);
    if (album) {
      showToast(t.albumThemeToast(album.title));
    }
  };

  const handleToggleTheme = () => {
    handleSelectTheme(theme === 'fluctus' ? 'valigia' : 'fluctus');
  };

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'ja' ? 'zh' : 'ja'));
  };

  const handleEnterPreview = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('preview', '0515');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history mutation errors in sandboxed contexts
    }
    setPreviewTargetMs(Date.now() + 5000);
    setNowMs(Date.now());
    setPreviewActive(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplayPreview = () => {
    setPreviewTargetMs(Date.now() + 5000);
    setNowMs(Date.now());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitPreview = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('preview');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history mutation errors in sandboxed contexts
    }
    setPreviewActive(false);
    setNowMs(Date.now());
  };

  const handleLightUp = async () => {
    if (lighting) return;
    setLighting(true);
    canvasRef.current?.emitLight();

    try {
      const res = await postCandle();
      setCandles(res.candles);
      const seq = res.sequence ?? res.candles;
      if (isMilestoneCount(seq, isLocalPreview)) {
        canvasRef.current?.emitMilestone();
        showToast(t.milestoneToast(seq));
      } else {
        showToast(t.lightToast(seq));
      }
    } catch {
      showToast(t.lightErrorToast);
    } finally {
      window.setTimeout(() => setLighting(false), 260);
    }
  };

  const handleCreateWish = async (payload: {
    nickname: string;
    is_anonymous?: boolean;
    message: string;
    skin: WishSkin;
    is_capsule: boolean;
  }): Promise<{ ok: true; wish: WishItem } | { ok: false; error?: string }> => {
    setSubmittingWish(true);
    try {
      const res = await createWish(payload, previewActive && isCelebration);
      const created = res.wish;
      const isPending = Boolean(res.pending);
      if (!isPending) {
        setWishesCount((c) => c + 1);
        if (selectedSkin === 'all' || selectedSkin === created.skin) {
          setWishes((prev) => [created, ...prev]);
        }
      }
      setWriteOpen(false);
      showToast(
        isPending
          ? t.submitPendingToast
          : created.sealed
            ? t.submitCapsuleSuccessToast
            : t.submitSuccessToast,
      );

      // Immediately open personal commemorative card keepsake modal
      setCardModal({
        target: created,
        overrideMessage: payload.message,
      });
      return { ok: true, wish: created };
    } catch (err) {
      if (err instanceof ApiHttpError && err.code === 'BLOCKED_CONTENT') {
        showToast(t.submitBlockedError);
        return { ok: false, error: t.submitBlockedError };
      }
      showToast(t.submitErrorToast);
      return { ok: false, error: t.submitErrorToast };
    } finally {
      setSubmittingWish(false);
    }
  };

  const handleLikeWish = async (id: number) => {
    if (likedIds.has(id)) return;
    markWishLiked(id);
    setLikedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setWishes((prev) =>
      prev.map((w) => (w.id === id ? { ...w, likes: w.likes + 1 } : w)),
    );
    setRandomWish((prev) =>
      prev && prev.id === id ? { ...prev, likes: prev.likes + 1 } : prev,
    );

    try {
      const res = await likeWish(id);
      setWishes((prev) =>
        prev.map((w) => (w.id === id ? { ...w, likes: res.likes } : w)),
      );
      setRandomWish((prev) =>
        prev && prev.id === id ? { ...prev, likes: res.likes } : prev,
      );
    } catch {
      // Keep optimistic state gracefully
    }
  };

  const handleOpenRandom = () => {
    const candidates = wishes.filter((w) => !w.sealed);
    if (candidates.length === 0) {
      showToast(t.randomEmptyToast);
      return;
    }
    const pool =
      randomWish && candidates.length > 1
        ? candidates.filter((w) => w.id !== randomWish.id)
        : candidates;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setRandomWish(picked);
  };

  const handleOpenCard = (wish: WishItem) => {
    setRandomWish(null);
    setCardModal({ target: wish });
  };

  return (
    <div className="min-h-[100svh] overflow-x-clip">
      {previewActive && (
        <PreviewBanner
          lang={lang}
          onReplay={handleReplayPreview}
          onExit={handleExitPreview}
        />
      )}

      <Header
        theme={theme}
        lang={lang}
        previewActive={previewActive}
        isCelebration={isCelebration}
        onToggleTheme={handleToggleTheme}
        onToggleLang={handleToggleLang}
      />

      <ToastNotice message={toastMessage} topOffset={previewActive} />

      <main>
        <HeroCountdown
          lang={lang}
          theme={theme}
          countdown={countdown}
          isCelebration={isCelebration}
          candles={candles}
          lighting={lighting}
          previewActive={previewActive}
          canvasRef={canvasRef}
          onLightUp={() => {
            void handleLightUp();
          }}
        />

        <div className="themed-canvas-surface relative">
          {/* Subtle outer publication margin hairlines (Wide desktop only) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-6xl -translate-x-1/2 border-x border-[var(--border-hairline)]/45 xl:block"
          />

          <DiscographyShowcase
            lang={lang}
            theme={theme}
            albumMeta={albumMeta}
            onSelectTheme={handleSelectTheme}
          />

          <EditorialDivider label="INTERLUDE" />

          {/* Editorial Interlude Band: Daily Song Note & Music Journey Timeline */}
          <section className="space-y-20 py-20 sm:space-y-28 sm:py-28">
            <RevealSection>
              <DailySongCard
                lang={lang}
                theme={theme}
                albumMeta={albumMeta}
                onSelectTheme={handleSelectTheme}
              />
            </RevealSection>

            <EditorialDivider label="2023 — 2027" />

            <MusicTimeline
              lang={lang}
              theme={theme}
              albumMeta={albumMeta}
              onSelectTheme={handleSelectTheme}
              onJumpToWishes={() => {
                const el = document.getElementById('wishes');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </section>

          <EditorialDivider label="05.15" />

          <RevealSection>
            <WishWall
              lang={lang}
              wishes={wishes}
              totalCount={wishesCount}
              selectedSkin={selectedSkin}
              loading={loadingWishes}
              loadingMore={loadingMoreWishes}
              hasMore={hasMoreWishes}
              likedIds={likedIds}
              onSelectSkin={setSelectedSkin}
              onOpenWrite={() => setWriteOpen(true)}
              onOpenRandom={handleOpenRandom}
              onLoadMore={() => {
                void loadWishes(
                  selectedSkin,
                  wishPage + 1,
                  true,
                  previewActive && isCelebration,
                );
              }}
              onLike={(id) => {
                void handleLikeWish(id);
              }}
              onOpenCard={handleOpenCard}
            />
          </RevealSection>

          <Footer
            lang={lang}
            isLocalPreview={isLocalPreview}
            onEnterPreview={handleEnterPreview}
          />
        </div>
      </main>

      <WriteWishModal
        open={writeOpen}
        lang={lang}
        defaultSkin={theme}
        submitting={submittingWish}
        onClose={() => setWriteOpen(false)}
        onSubmit={handleCreateWish}
      />

      <RandomWishModal
        wish={randomWish}
        lang={lang}
        liked={randomWish ? likedIds.has(randomWish.id) : false}
        onClose={() => setRandomWish(null)}
        onDrawAgain={handleOpenRandom}
        onLike={(id) => {
          void handleLikeWish(id);
        }}
        onOpenCard={handleOpenCard}
      />

      <CommemorativeCardModal
        target={cardModal?.target ?? null}
        overrideMessage={cardModal?.overrideMessage}
        lang={lang}
        onClose={() => setCardModal(null)}
      />

      <SoundToggle theme={theme} lang={lang} isCelebration={isCelebration} />
    </div>
  );
}
