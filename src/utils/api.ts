import type {
  CandleResponse,
  CreateWishPayload,
  CreateWishResponse,
  LikeResponse,
  StatsResponse,
  WishItem,
  WishSkin,
  WishesResponse,
} from '../types';
import { createInitialMockState, type LocalDemoState, type StoredMockWish } from '../data/mockSeeds';
import { BIRTHDAY_UTC_MS, getJstDateString } from './time';

const DEMO_STORAGE_KEY = 'yoppi0515_local_demo_v2';
const LEGACY_DEMO_KEY = 'yoppi0515_local_demo_v1';
const LIKED_STORAGE_KEY = 'yoppi0515_liked_wishes_v2';
const LEGACY_LIKED_KEY = 'yoppi0515_liked_wishes_v1';

let localPreviewMode = false;
const modeListeners = new Set<(isLocal: boolean) => void>();

export function isLocalPreviewMode(): boolean {
  return localPreviewMode;
}

export function subscribeLocalPreviewMode(listener: (isLocal: boolean) => void): () => void {
  modeListeners.add(listener);
  listener(localPreviewMode);
  return () => {
    modeListeners.delete(listener);
  };
}

function setLocalPreviewMode(active: boolean): void {
  if (localPreviewMode !== active) {
    localPreviewMode = active;
    modeListeners.forEach((fn) => fn(active));
  }
}

function loadDemoState(): LocalDemoState {
  try {
    window.localStorage.removeItem(LEGACY_DEMO_KEY);
    window.localStorage.removeItem(LEGACY_LIKED_KEY);
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDemoState;
      if (
        typeof parsed.candles === 'number' &&
        typeof parsed.nextId === 'number' &&
        Array.isArray(parsed.wishes)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and initialize fresh zeroed state
  }
  const initial = createInitialMockState();
  saveDemoState(initial);
  return initial;
}

function saveDemoState(state: LocalDemoState): void {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

function serializeDemoWish(
  wish: StoredMockWish,
  unlocked: boolean,
  displayNo?: number,
): WishItem {
  const sealed = wish.is_capsule && !unlocked;
  const trimmedNick = wish.nickname.trim();
  const isAnonymous =
    Boolean(wish.is_anonymous) || trimmedNick.length === 0 || trimmedNick === '__ANONYMOUS__';
  const resolvedNo = typeof displayNo === 'number' && displayNo > 0 ? displayNo : wish.id;
  return {
    id: wish.id,
    display_no: resolvedNo,
    wish_number: resolvedNo,
    nickname: isAnonymous ? '' : wish.nickname,
    is_anonymous: isAnonymous,
    message: sealed ? '' : wish.message,
    skin: wish.skin,
    is_capsule: wish.is_capsule,
    sealed,
    likes: wish.likes,
    created_at: wish.created_at,
  };
}

export class ApiHttpError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/**
 * Checks whether the response came from a real JSON Pages Function endpoint.
 * Vite dev server returns 200 OK with text/html for unknown /api/* paths;
 * checking content-type ensures seamless fallback to Local Preview mode.
 */
async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  if (!res.ok) {
    if (!isJson || res.status === 502 || res.status === 503) {
      throw new TypeError('BACKEND_UNAVAILABLE');
    }
    let errMsg = `HTTP ${res.status}`;
    let errCode: string | undefined;
    let hasApiFlag = false;
    try {
      const body = (await res.json()) as { ok?: unknown; code?: unknown; error?: string };
      hasApiFlag = typeof body.ok === 'boolean';
      if (typeof body.code === 'string' && body.code) errCode = body.code;
      if (body.error) errMsg = body.error;
    } catch {
      if (res.status === 404) {
        throw new TypeError('BACKEND_UNAVAILABLE');
      }
    }
    if (res.status === 404 && !hasApiFlag) {
      throw new TypeError('BACKEND_UNAVAILABLE');
    }
    throw new ApiHttpError(res.status, errMsg, errCode);
  }

  if (!isJson) {
    throw new TypeError('BACKEND_UNAVAILABLE');
  }

  return (await res.json()) as T;
}

export async function fetchStats(preview: boolean): Promise<StatsResponse> {
  if (localPreviewMode) {
    const state = loadDemoState();
    return {
      ok: true,
      candles: state.candles,
      wishes_count: state.wishes.length,
      server_time: new Date().toISOString(),
      unlocked: preview || Date.now() >= BIRTHDAY_UTC_MS,
    };
  }
  try {
    const query = preview ? '?preview=0515' : '';
    const data = await fetchJson<StatsResponse>(`/api/stats${query}`);
    setLocalPreviewMode(false);
    return data;
  } catch (err) {
    if (err instanceof ApiHttpError) throw err;
    setLocalPreviewMode(true);
    const state = loadDemoState();
    return {
      ok: true,
      candles: state.candles,
      wishes_count: state.wishes.length,
      server_time: new Date().toISOString(),
      unlocked: preview || Date.now() >= BIRTHDAY_UTC_MS,
    };
  }
}

export async function postCandle(): Promise<CandleResponse> {
  if (localPreviewMode) {
    const state = loadDemoState();
    state.candles += 1;
    saveDemoState(state);
    return {
      ok: true,
      candles: state.candles,
      sequence: state.candles,
    };
  }
  try {
    const data = await fetchJson<CandleResponse>('/api/candle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    setLocalPreviewMode(false);
    return data;
  } catch (err) {
    if (err instanceof ApiHttpError) throw err;
    setLocalPreviewMode(true);
    const state = loadDemoState();
    state.candles += 1;
    saveDemoState(state);
    return {
      ok: true,
      candles: state.candles,
      sequence: state.candles,
    };
  }
}

function demoFetchWishes(params: {
  skin: WishSkin | 'all';
  page: number;
  limit: number;
  preview: boolean;
}): WishesResponse {
  const state = loadDemoState();
  const unlocked = params.preview || Date.now() >= BIRTHDAY_UTC_MS;
  const rankedAsc = [...state.wishes].sort((a, b) => {
    const cmp = a.created_at.localeCompare(b.created_at);
    return cmp !== 0 ? cmp : a.id - b.id;
  });
  const displayNoById = new Map<number, number>();
  rankedAsc.forEach((item, idx) => {
    displayNoById.set(item.id, idx + 1);
  });
  const filtered =
    params.skin === 'all'
      ? state.wishes
      : state.wishes.filter((item) => item.skin === params.skin);
  const sorted = [...filtered].sort(
    (a, b) => (displayNoById.get(b.id) ?? 0) - (displayNoById.get(a.id) ?? 0),
  );
  const offset = (params.page - 1) * params.limit;
  const pageItems = sorted
    .slice(offset, offset + params.limit)
    .map((item) => serializeDemoWish(item, unlocked, displayNoById.get(item.id)));
  return {
    ok: true,
    wishes: pageItems,
    total: sorted.length,
    page: params.page,
    limit: params.limit,
    has_more: offset + pageItems.length < sorted.length,
    unlocked,
  };
}

function demoCreateWish(payload: CreateWishPayload, preview: boolean): CreateWishResponse {
  const state = loadDemoState();
  const unlocked = preview || Date.now() >= BIRTHDAY_UTC_MS;
  const cleanNick = payload.nickname.trim();
  const isAnonymous = Boolean(payload.is_anonymous) || cleanNick.length === 0;
  const newWish: StoredMockWish = {
    id: state.nextId,
    nickname: isAnonymous ? '' : cleanNick,
    is_anonymous: isAnonymous,
    message: payload.message.trim(),
    skin: payload.skin,
    is_capsule: Date.now() >= BIRTHDAY_UTC_MS ? false : payload.is_capsule,
    likes: 0,
    created_at: new Date().toISOString(),
  };
  state.nextId += 1;
  state.wishes = [newWish, ...state.wishes];
  saveDemoState(state);
  return {
    ok: true,
    pending: false,
    wish: serializeDemoWish(newWish, unlocked, state.wishes.length),
  };
}

function demoLikeWish(wishId: number): LikeResponse {
  const state = loadDemoState();
  const target = state.wishes.find((item) => item.id === wishId);
  if (!target) {
    throw new ApiHttpError(404, 'Wish not found.');
  }
  target.likes += 1;
  saveDemoState(state);
  return {
    ok: true,
    id: target.id,
    likes: target.likes,
  };
}

export async function fetchWishes(params: {
  skin: WishSkin | 'all';
  page: number;
  limit: number;
  preview: boolean;
}): Promise<WishesResponse> {
  if (localPreviewMode) return demoFetchWishes(params);

  const qs = new URLSearchParams();
  if (params.skin !== 'all') qs.set('skin', params.skin);
  qs.set('page', String(params.page));
  qs.set('limit', String(params.limit));
  if (params.preview) qs.set('preview', '0515');

  try {
    const data = await fetchJson<WishesResponse>(`/api/wishes?${qs.toString()}`);
    setLocalPreviewMode(false);
    return data;
  } catch (err) {
    if (err instanceof ApiHttpError) throw err;
    setLocalPreviewMode(true);
    return demoFetchWishes(params);
  }
}

export async function createWish(
  payload: CreateWishPayload,
  preview: boolean,
): Promise<CreateWishResponse> {
  if (localPreviewMode) return demoCreateWish(payload, preview);

  const query = preview ? '?preview=0515' : '';
  try {
    const data = await fetchJson<CreateWishResponse>(`/api/wishes${query}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setLocalPreviewMode(false);
    return data;
  } catch (err) {
    if (err instanceof ApiHttpError) throw err;
    setLocalPreviewMode(true);
    return demoCreateWish(payload, preview);
  }
}

export async function likeWish(wishId: number): Promise<LikeResponse> {
  if (localPreviewMode) return demoLikeWish(wishId);

  try {
    const data = await fetchJson<LikeResponse>(`/api/wishes/${wishId}/like`, {
      method: 'POST',
    });
    setLocalPreviewMode(false);
    return data;
  } catch (err) {
    if (err instanceof ApiHttpError) throw err;
    setLocalPreviewMode(true);
    return demoLikeWish(wishId);
  }
}

export function getLikedWishIds(): Set<number> {
  try {
    const raw = window.localStorage.getItem(LIKED_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as number[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function markWishLiked(wishId: number): void {
  const liked = getLikedWishIds();
  liked.add(wishId);
  try {
    window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(Array.from(liked)));
  } catch {
    // Ignore storage errors
  }
}

export class AdminApiError extends Error {
  status: number;
  code: 'UNAUTHORIZED' | 'UNCONFIGURED' | 'RATE_LIMITED' | 'BACKEND_UNAVAILABLE' | 'HTTP_ERROR';
  constructor(
    status: number,
    message: string,
    code: AdminApiError['code'] = 'HTTP_ERROR',
  ) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function fetchAdminJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new AdminApiError(0, '无法连接审核接口', 'BACKEND_UNAVAILABLE');
  }

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  if (!isJson) {
    throw new AdminApiError(res.status, '当前为本地静态预览环境，未挂载后端审核接口。', 'BACKEND_UNAVAILABLE');
  }

  let body: { ok?: unknown; error?: string } & Record<string, unknown>;
  try {
    body = (await res.json()) as { ok?: unknown; error?: string } & Record<string, unknown>;
  } catch {
    throw new AdminApiError(res.status, '响应解析失败', 'BACKEND_UNAVAILABLE');
  }

  if (!res.ok) {
    const msg = typeof body.error === 'string' && body.error ? body.error : `HTTP ${res.status}`;
    if (res.status === 401) {
      throw new AdminApiError(401, msg, 'UNAUTHORIZED');
    }
    if (res.status === 503) {
      throw new AdminApiError(503, msg, 'UNCONFIGURED');
    }
    if (res.status === 429) {
      throw new AdminApiError(429, msg, 'RATE_LIMITED');
    }
    if (res.status === 404 && typeof body.ok !== 'boolean') {
      throw new AdminApiError(404, '当前环境未挂载后端审核接口。', 'BACKEND_UNAVAILABLE');
    }
    throw new AdminApiError(res.status, msg, 'HTTP_ERROR');
  }

  return body as T;
}

export async function adminLogin(
  password: string,
): Promise<{ ok: boolean; moderation_required: boolean }> {
  return fetchAdminJson('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
}

export async function adminLogout(): Promise<{ ok: boolean }> {
  return fetchAdminJson('/api/admin/logout', { method: 'POST' });
}

export async function fetchAdminWishes(params: {
  status: import('../types').WishStatus;
  page?: number;
  limit?: number;
}): Promise<import('../types').AdminWishesResponse> {
  const qs = new URLSearchParams();
  qs.set('status', params.status);
  qs.set('page', String(params.page ?? 1));
  qs.set('limit', String(params.limit ?? 30));
  return fetchAdminJson(`/api/admin/wishes?${qs.toString()}`);
}

export async function updateAdminWishStatus(
  id: number,
  status: import('../types').WishStatus,
): Promise<{ ok: boolean; id: number; status: import('../types').WishStatus }> {
  return fetchAdminJson(`/api/admin/wishes/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
}

export async function approveAdminWish(
  id: number,
): Promise<{ ok: boolean; id: number; status: import('../types').WishStatus }> {
  return updateAdminWishStatus(id, 'approved');
}

export async function hideAdminWish(
  id: number,
): Promise<{ ok: boolean; id: number; status: import('../types').WishStatus }> {
  return updateAdminWishStatus(id, 'hidden');
}

export async function restoreAdminWish(
  id: number,
): Promise<{ ok: boolean; id: number; status: import('../types').WishStatus }> {
  return updateAdminWishStatus(id, 'approved');
}

export async function deleteAdminWish(
  id: number,
): Promise<{ ok: boolean; id: number; deleted: boolean }> {
  return fetchAdminJson(`/api/admin/wishes/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminSettings(): Promise<import('../types').AdminSettingsResponse> {
  return fetchAdminJson('/api/admin/settings');
}

export async function updateAdminSettings(
  payload: Partial<import('../types').ModerationSettings>,
): Promise<import('../types').AdminSettingsResponse> {
  return fetchAdminJson('/api/admin/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminBannedIps(): Promise<import('../types').AdminBannedIpsResponse> {
  return fetchAdminJson('/api/admin/banned-ips');
}

export async function banAdminIp(
  payload: import('../types').AdminBanIpPayload,
): Promise<import('../types').AdminBanIpResponse> {
  return fetchAdminJson('/api/admin/banned-ips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function unbanAdminIp(
  ip: string,
): Promise<import('../types').AdminUnbanIpResponse> {
  return fetchAdminJson('/api/admin/banned-ips', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ip }),
  });
}

const LAST_VISIT_DATE_KEY = 'yoppi0515_last_visit_jst_date';
let visitReportedThisLoad = false;

/**
 * Fires once per public homepage load without affecting localPreviewMode or UI flow.
 * Skips /admin routes and gracefully ignores network/missing-table errors.
 */
export function reportPageVisit(): void {
  if (typeof window === 'undefined' || visitReportedThisLoad) return;
  if (typeof navigator !== 'undefined' && navigator.webdriver === true) return;
  if (
    typeof document !== 'undefined' &&
    (document.visibilityState as string) === 'prerender'
  ) {
    return;
  }
  const pathname = window.location.pathname;
  if (pathname === '/admin' || pathname === '/admin/') return;
  visitReportedThisLoad = true;

  let isNewUv = true;
  const todayJst = getJstDateString();
  try {
    const lastDate = window.localStorage.getItem(LAST_VISIT_DATE_KEY);
    if (lastDate === todayJst) {
      isNewUv = false;
    } else {
      window.localStorage.setItem(LAST_VISIT_DATE_KEY, todayJst);
    }
  } catch {
    // Default to isNewUv = true when localStorage is unavailable
  }

  try {
    void fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
        is_new_uv: isNewUv,
      }),
      keepalive: true,
    }).catch(() => {
      // Silently ignore visit reporting errors
    });
  } catch {
    // Silently ignore synchronous fetch errors
  }
}

export async function fetchAdminAnalytics(): Promise<import('../types').AdminAnalyticsResponse> {
  return fetchAdminJson('/api/admin/analytics');
}

export const EMPTY_ALBUM_META: import('../types').AlbumMetaMap = {
  laValigia: { artworkUrl: null, appleMusicUrl: null },
  fluctus: { artworkUrl: null, appleMusicUrl: null },
};

function sanitizeArtworkUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'mzstatic.com' && !host.endsWith('.mzstatic.com')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeAppleMusicUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'music.apple.com' && host !== 'itunes.apple.com') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Fetches dynamic official Apple iTunes artwork & Apple Music links from /api/album-meta.
 * Never flips localPreviewMode and falls back cleanly to empty metadata on failure.
 */
export async function fetchAlbumMeta(): Promise<import('../types').AlbumMetaMap> {
  try {
    const res = await fetch('/api/album-meta', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return EMPTY_ALBUM_META;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return EMPTY_ALBUM_META;
    const data = (await res.json()) as Partial<import('../types').AlbumMetaResponse>;
    if (!data?.ok || !data.albums) return EMPTY_ALBUM_META;
    return {
      laValigia: {
        artworkUrl: sanitizeArtworkUrl(data.albums.laValigia?.artworkUrl),
        appleMusicUrl: sanitizeAppleMusicUrl(data.albums.laValigia?.appleMusicUrl),
      },
      fluctus: {
        artworkUrl: sanitizeArtworkUrl(data.albums.fluctus?.artworkUrl),
        appleMusicUrl: sanitizeAppleMusicUrl(data.albums.fluctus?.appleMusicUrl),
      },
    };
  } catch {
    return EMPTY_ALBUM_META;
  }
}


