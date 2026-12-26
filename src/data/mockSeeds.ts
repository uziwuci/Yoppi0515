import type { WishSkin } from '../types';

export interface StoredMockWish {
  id: number;
  nickname: string;
  is_anonymous?: boolean;
  message: string;
  skin: WishSkin;
  is_capsule: boolean;
  likes: number;
  created_at: string;
}

export interface LocalDemoState {
  candles: number;
  nextId: number;
  wishes: StoredMockWish[];
}

/**
 * 正式上线前已彻底清零：本地兜底模式初始点亮数为 0，祝福列表为空数组。
 */
export function createInitialMockState(): LocalDemoState {
  return {
    candles: 0,
    nextId: 1,
    wishes: [],
  };
}
