export type ThemeMode = 'fluctus' | 'valigia';

export type Lang = 'ja' | 'zh';

export type WishSkin = 'fluctus' | 'valigia' | 'page' | 'live';

export interface WishItem {
  id: number;
  wish_number: number;
  nickname: string;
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
  message: string;
  skin: WishSkin;
  is_capsule: boolean;
}

export interface CreateWishResponse {
  ok: boolean;
  wish: WishItem;
}

export interface LikeResponse {
  ok: boolean;
  id: number;
  likes: number;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  completed: boolean;
}

export interface CardPreviewTarget {
  wish_number: number;
  nickname: string;
  message: string;
  skin: WishSkin;
  is_capsule: boolean;
  sealed: boolean;
  created_at: string;
}
