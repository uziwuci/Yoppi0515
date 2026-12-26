export type AlbumMetaKey = 'laValigia' | 'fluctus';

export interface AlbumMetaEntry {
  artworkUrl: string | null;
  appleMusicUrl: string | null;
}

export interface AlbumMetaCollection {
  laValigia: AlbumMetaEntry;
  fluctus: AlbumMetaEntry;
}

export interface ItunesAlbumResult {
  wrapperType?: unknown;
  collectionType?: unknown;
  collectionId?: unknown;
  artistId?: unknown;
  artistName?: unknown;
  collectionName?: unknown;
  trackCount?: unknown;
  artworkUrl100?: unknown;
  collectionViewUrl?: unknown;
}

export const YOSHINO_AOYAMA_ARTIST_ID = '1122368744';

export const ARTIST_LOOKUP_URL = `https://itunes.apple.com/lookup?id=${YOSHINO_AOYAMA_ARTIST_ID}&country=jp&entity=album&limit=50`;

export const SEARCH_URLS: Record<AlbumMetaKey, string> = {
  laValigia:
    'https://itunes.apple.com/search?term=%E9%9D%92%E5%B1%B1%E5%90%89%E8%83%BD+la+valigia&country=jp&entity=album&limit=10',
  fluctus:
    'https://itunes.apple.com/search?term=%E9%9D%92%E5%B1%B1%E5%90%89%E8%83%BD+Fluctus&country=jp&entity=album&limit=10',
};

const EMPTY_ENTRY: AlbumMetaEntry = {
  artworkUrl: null,
  appleMusicUrl: null,
};

/**
 * Validates that an artwork URL is HTTPS on an official mzstatic.com domain
 * and upgrades the thumbnail size suffix (e.g. 100x100bb.jpg) to 600x600bb.jpg.
 */
export function upgradeAndValidateArtworkUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase();
  if (host !== 'mzstatic.com' && !host.endsWith('.mzstatic.com')) {
    return null;
  }
  parsed.pathname = parsed.pathname.replace(/\/\d+x\d+bb\.[a-z0-9]+$/i, '/600x600bb.jpg');
  return parsed.toString();
}

/**
 * Validates that an album link belongs to an official Apple Music / iTunes HTTPS domain.
 */
export function validateAppleMusicUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase();
  if (host !== 'music.apple.com' && host !== 'itunes.apple.com') {
    return null;
  }
  return parsed.toString();
}

export function isMatchingArtistName(artistName: string): boolean {
  const trimmed = artistName.trim();
  if (!trimmed) return false;
  return trimmed.includes('青山吉能') || trimmed.toLowerCase().includes('yoshino aoyama');
}

export function isExactSoloArtistName(artistName: string): boolean {
  const trimmed = artistName.trim();
  if (!trimmed) return false;
  return trimmed === '青山吉能' || trimmed.toLowerCase() === 'yoshino aoyama';
}

export function isMatchingAlbumTitle(collectionName: string, key: AlbumMetaKey): boolean {
  const norm = collectionName.normalize('NFKC').trim().toLowerCase();
  if (!norm) return false;
  // Exclude singles so full studio albums always match
  if (/\s*-\s*single$/i.test(norm)) return false;

  if (key === 'laValigia') {
    return norm === 'la valigia' || /^la valigia[\s(（\-:]/.test(norm);
  }
  return norm === 'fluctus' || /^fluctus[\s(（\-:]/.test(norm);
}

/**
 * Double-checks both artist identity (青山吉能 / Yoshino Aoyama) and album title
 * to prevent matching unrelated foreign albums with identical names.
 */
export function findVerifiedAlbumMeta(
  results: readonly ItunesAlbumResult[],
  key: AlbumMetaKey,
): AlbumMetaEntry {
  const expectedTitle = key === 'laValigia' ? 'la valigia' : 'fluctus';
  let bestScore = -1;
  let bestEntry: AlbumMetaEntry = { ...EMPTY_ENTRY };

  for (const item of results) {
    if (!item || typeof item !== 'object') continue;
    if (typeof item.wrapperType === 'string' && item.wrapperType !== 'collection') {
      continue;
    }
    if (typeof item.artistName !== 'string' || typeof item.collectionName !== 'string') {
      continue;
    }
    if (!isMatchingArtistName(item.artistName)) continue;
    if (!isMatchingAlbumTitle(item.collectionName, key)) continue;

    const artworkUrl = upgradeAndValidateArtworkUrl(item.artworkUrl100);
    if (!artworkUrl) continue;

    const appleMusicUrl = validateAppleMusicUrl(item.collectionViewUrl);
    const normTitle = item.collectionName.normalize('NFKC').trim().toLowerCase();
    const trackCount =
      typeof item.trackCount === 'number' && Number.isFinite(item.trackCount)
        ? Math.max(0, Math.min(15, item.trackCount))
        : 0;

    let score = trackCount;
    if (isExactSoloArtistName(item.artistName)) score += 100;
    if (normTitle === expectedTitle) score += 50;
    if (appleMusicUrl) score += 20;

    if (score > bestScore) {
      bestScore = score;
      bestEntry = { artworkUrl, appleMusicUrl };
    }
  }

  return bestEntry;
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

async function fetchItunesJson(
  url: string,
  fetchImpl: FetchLike,
  timeoutMs = 6000,
): Promise<ItunesAlbumResult[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: unknown };
    return Array.isArray(data.results) ? (data.results as ItunesAlbumResult[]) : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Queries Apple's public iTunes API for official artwork URLs and Apple Music links.
 * Never downloads or proxies image binaries.
 */
export async function fetchAlbumMetaFromApple(
  fetchImpl: FetchLike = fetch,
): Promise<AlbumMetaCollection> {
  const lookupResults = await fetchItunesJson(ARTIST_LOOKUP_URL, fetchImpl);
  let laValigia = findVerifiedAlbumMeta(lookupResults, 'laValigia');
  let fluctus = findVerifiedAlbumMeta(lookupResults, 'fluctus');

  const fallbackTasks: Array<Promise<void>> = [];
  if (!laValigia.artworkUrl) {
    fallbackTasks.push(
      fetchItunesJson(SEARCH_URLS.laValigia, fetchImpl).then((results) => {
        laValigia = findVerifiedAlbumMeta(results, 'laValigia');
      }),
    );
  }
  if (!fluctus.artworkUrl) {
    fallbackTasks.push(
      fetchItunesJson(SEARCH_URLS.fluctus, fetchImpl).then((results) => {
        fluctus = findVerifiedAlbumMeta(results, 'fluctus');
      }),
    );
  }

  if (fallbackTasks.length > 0) {
    await Promise.all(fallbackTasks);
  }

  return { laValigia, fluctus };
}
