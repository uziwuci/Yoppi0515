export type ThemeMode = 'fluctus' | 'valigia';

export type Lang = 'ja' | 'zh';

export type WishSkin = 'fluctus' | 'valigia' | 'page' | 'live';

export type WishStatus = 'approved' | 'pending' | 'blocked' | 'hidden';

export interface WishItem {
  id: number;
  display_no?: number;
  wish_number: number;
  nickname: string;
  is_anonymous?: boolean;
  message: string;
  skin: WishSkin;
  is_capsule: boolean;
  sealed: boolean;
  likes: number;
  created_at: string;
}

export interface StatsResponse {
  ok: boolean;
  candles: number;
  wishes_count: number;
  server_time: string;
  unlocked: boolean;
}

export interface CandleResponse {
  ok: boolean;
  candles: number;
  sequence: number;
}

export interface WishesResponse {
  ok: boolean;
  wishes: WishItem[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
  unlocked: boolean;
}

export interface CreateWishPayload {
  nickname: string;
  is_anonymous?: boolean;
  message: string;
  skin: WishSkin;
  is_capsule: boolean;
}

export interface CreateWishResponse {
  ok: boolean;
  pending?: boolean;
  wish: WishItem;
}

export interface LikeResponse {
  ok: boolean;
  id: number;
  likes: number;
}

export interface AdminWishItem {
  id: number;
  display_no?: number | null;
  wish_number: number;
  nickname: string;
  is_anonymous?: boolean;
  message: string;
  skin: WishSkin;
  is_capsule: boolean;
  likes: number;
  status: WishStatus;
  client_ip?: string | null;
  is_ip_banned?: boolean;
  created_at: string;
}

export interface BannedIpItem {
  ip: string;
  reason: string;
  created_at: string;
}

export interface AdminBannedIpsResponse {
  ok: boolean;
  banned_ips: BannedIpItem[];
  total: number;
}

export type AdminBanWishAction = 'none' | 'hide' | 'delete';

export interface AdminBanIpPayload {
  ip: string;
  reason?: string;
  wish_id?: number;
  wish_action?: AdminBanWishAction;
}

export interface AdminBanIpResponse {
  ok: boolean;
  banned: BannedIpItem;
  wish_result?:
    | { action: 'none' }
    | { action: 'hide'; id: number; ok: boolean; code?: string }
    | { action: 'delete'; id: number; ok: boolean };
}

export interface AdminUnbanIpResponse {
  ok: boolean;
  ip: string;
  unbanned: boolean;
}

export interface AdminCounts {
  pending: number;
  approved: number;
  hidden: number;
  blocked: number;
}

export type BlockedAction = 'reject' | 'block' | 'drop';

export interface ModerationSettings {
  require_moderation: boolean;
  blocked_action: BlockedAction;
  blocked_words: string[];
}

export interface AdminSettingsResponse {
  ok: boolean;
  settings: ModerationSettings;
}

export interface AnalyticsCountryRow {
  country: string;
  pv: number;
  uv: number;
}

export interface AnalyticsSourceRow {
  source: string;
  pv: number;
  uv: number;
}

export interface AnalyticsDailyRow {
  date: string;
  pv: number;
  uv: number;
}

export interface AdminAnalyticsResponse {
  ok: boolean;
  table_ready: boolean;
  today: {
    date: string;
    pv: number;
    uv: number;
  };
  total: {
    pv: number;
    uv: number;
  };
  countries: AnalyticsCountryRow[];
  sources: AnalyticsSourceRow[];
  daily: AnalyticsDailyRow[];
}

export interface AdminWishesResponse {
  ok: boolean;
  wishes: AdminWishItem[];
  counts: AdminCounts;
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
  moderation_required: boolean;
  hidden_ready?: boolean;
  client_ip_ready?: boolean;
  banned_ips_count?: number;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  completed: boolean;
}

export interface CardPreviewTarget {
  display_no?: number;
  wish_number: number;
  nickname: string;
  is_anonymous?: boolean;
  message: string;
  skin: WishSkin;
  is_capsule: boolean;
  sealed: boolean;
  created_at: string;
}

export interface AlbumMetaEntry {
  artworkUrl: string | null;
  appleMusicUrl: string | null;
}

export interface AlbumMetaMap {
  laValigia: AlbumMetaEntry;
  fluctus: AlbumMetaEntry;
}

export interface AlbumMetaResponse {
  ok: boolean;
  albums: AlbumMetaMap;
}
