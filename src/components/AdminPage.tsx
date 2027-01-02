import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  ChevronRight,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldBan,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type {
  AdminAnalyticsResponse,
  AdminBanWishAction,
  AdminCounts,
  AdminWishItem,
  BannedIpItem,
  BlockedAction,
  ModerationSettings,
  WishStatus,
} from '../types';
import {
  AdminApiError,
  adminLogin,
  adminLogout,
  approveAdminWish,
  banAdminIp,
  deleteAdminWish,
  fetchAdminAnalytics,
  fetchAdminBannedIps,
  fetchAdminSettings,
  fetchAdminWishes,
  hideAdminWish,
  restoreAdminWish,
  unbanAdminIp,
  updateAdminSettings,
} from '../utils/api';
import { isWishAnonymous, resolveWishAuthor } from '../data/i18n';
import { formatJstDateTime, formatWishNumber } from '../utils/time';
import { AdminBlockedWordsModal } from './AdminBlockedWordsModal';
import { AdminBannedIpsModal } from './AdminBannedIpsModal';
import { AdminBanConfirmModal } from './AdminBanConfirmModal';

type AdminTab = WishStatus | 'analytics' | 'settings';

const STATUS_TABS: Array<{ key: WishStatus; label: string }> = [
  { key: 'pending', label: '待审核' },
  { key: 'approved', label: '已公开' },
  { key: 'hidden', label: '已隐藏' },
  { key: 'blocked', label: '已拦截' },
];

const BLOCKED_ACTION_OPTIONS: Array<{
  key: BlockedAction;
  label: string;
  desc: string;
}> = [
  {
    key: 'reject',
    label: '前台报错拒收',
    desc: '直接向提交者报错拒收，不入库并保留输入内容。',
  },
  {
    key: 'block',
    label: '静默进已拦截',
    desc: '前台显示正常提交成功，静默写入后台「已拦截」列表。',
  },
  {
    key: 'drop',
    label: '静默丢弃不入库',
    desc: '前台显示正常提交成功，直接丢弃且不写入数据库。',
  },
];

const COUNTRY_LABELS: Record<string, string> = {
  JP: '日本',
  CN: '中国大陆',
  TW: '中国台湾',
  HK: '中国香港',
  MO: '中国澳门',
  US: '美国',
  GB: '英国',
  KR: '韩国',
  SG: '新加坡',
  MY: '马来西亚',
  AU: '澳大利亚',
  CA: '加拿大',
  DE: '德国',
  FR: '法国',
  TH: '泰国',
  VN: '越南',
  PH: '菲律宾',
  ID: '印度尼西亚',
  NZ: '新西兰',
  UNKNOWN: '未知地区',
};

const SKIN_LABELS: Record<AdminWishItem['skin'], string> = {
  fluctus: 'Fluctus',
  valigia: 'la valigia',
  page: 'Page',
  live: 'Live',
};

const MAX_BLOCKED_WORDS = 500;
const MAX_BLOCKED_WORD_LENGTH = 60;

function formatCountryLabel(code: string): string {
  return COUNTRY_LABELS[code] ?? code;
}

function formatSourceLabel(source: string): string {
  if (source === 'x') return 'X (Twitter)';
  if (source === 'direct') return '直接访问';
  return source;
}

function formatSharePct(part: number, total: number): string {
  if (total <= 0 || part <= 0) return '0%';
  const pct = (part / total) * 100;
  return pct >= 10 || Number.isInteger(pct) ? `${Math.round(pct)}%` : `${pct.toFixed(1)}%`;
}

function formatMonthDay(isoDate: string): string {
  return isoDate.length >= 10 ? isoDate.slice(5, 10) : isoDate;
}

function formatAdminWishLabel(item: {
  id: number;
  status: WishStatus;
  display_no?: number | null;
}): string {
  if (
    item.status === 'approved' &&
    typeof item.display_no === 'number' &&
    Number.isFinite(item.display_no) &&
    item.display_no > 0
  ) {
    return `NO.${formatWishNumber(item.display_no)}`;
  }
  return `#${item.id}`;
}

function removeWishAndReindex(
  list: AdminWishItem[],
  removed: AdminWishItem,
): AdminWishItem[] {
  const removedNo =
    removed.status === 'approved' &&
    typeof removed.display_no === 'number' &&
    removed.display_no > 0
      ? removed.display_no
      : null;
  return list
    .filter((w) => w.id !== removed.id)
    .map((w) => {
      if (
        removedNo !== null &&
        w.status === 'approved' &&
        typeof w.display_no === 'number' &&
        w.display_no > removedNo
      ) {
        const nextNo = w.display_no - 1;
        return { ...w, display_no: nextNo, wish_number: nextNo };
      }
      return w;
    });
}

function normalizeWordKey(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(
      /[\s\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\p{P}\p{S}\p{Z}\p{Cf}]+/gu,
      '',
    );
}

function mapAdminError(err: unknown): string {
  if (err instanceof AdminApiError) {
    switch (err.code) {
      case 'UNAUTHORIZED':
        return '密码错误或登录已过期，请重新输入。';
      case 'UNCONFIGURED':
        return '后端尚未配置环境变量 ADMIN_PASSWORD，请先在 Cloudflare Pages 设置后重试。';
      case 'RATE_LIMITED':
        return '尝试过于频繁，请稍后再试。';
      case 'BACKEND_UNAVAILABLE':
        return '当前为本地静态预览环境，未挂载后端 Functions，部署到 Cloudflare Pages 后即可登录审核。';
      default:
        return err.message || '请求失败，请稍后重试。';
    }
  }
  return '网络异常，请稍后重试。';
}

export default function AdminPage() {
  const [bootstrapping, setBootstrapping] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('pending');
  const [wishes, setWishes] = useState<AdminWishItem[]>([]);
  const [counts, setCounts] = useState<AdminCounts>({
    pending: 0,
    approved: 0,
    hidden: 0,
    blocked: 0,
  });
  const [hiddenReady, setHiddenReady] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [moderationRequired, setModerationRequired] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [settings, setSettings] = useState<ModerationSettings>({
    require_moderation: true,
    blocked_action: 'block',
    blocked_words: [],
  });
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [wordBankOpen, setWordBankOpen] = useState(false);

  const [analytics, setAnalytics] = useState<AdminAnalyticsResponse | null>(null);
  const [analyticsLoaded, setAnalyticsLoaded] = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  const [bannedIps, setBannedIps] = useState<BannedIpItem[]>([]);
  const [bannedIpsCount, setBannedIpsCount] = useState(0);
  const [bannedIpsLoaded, setBannedIpsLoaded] = useState(false);
  const [loadingBannedIps, setLoadingBannedIps] = useState(false);
  const [bannedIpsError, setBannedIpsError] = useState<string | null>(null);
  const [bannedIpsModalOpen, setBannedIpsModalOpen] = useState(false);
  const [banTargetWish, setBanTargetWish] = useState<AdminWishItem | null>(null);
  const [banSubmitting, setBanSubmitting] = useState(false);
  const [banModalError, setBanModalError] = useState<string | null>(null);
  const [unbanningIp, setUnbanningIp] = useState<string | null>(null);

  // Set page metadata & noindex robots tag strictly for /admin
  useEffect(() => {
    const prevTitle = document.title;
    document.title = '05.15 — 留言审核后台';
    document.documentElement.setAttribute('lang', 'zh-CN');
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    let created = false;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
      created = true;
    }
    const prevContent = meta.content;
    meta.content = 'noindex, nofollow';

    return () => {
      document.title = prevTitle;
      if (created) {
        meta?.remove();
      } else if (meta) {
        meta.content = prevContent;
      }
    };
  }, []);

  const flashNotice = useCallback((text: string) => {
    setNotice(text);
    window.setTimeout(() => {
      setNotice((cur) => (cur === text ? null : cur));
    }, 2600);
  }, []);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    setAnalyticsError(null);
    try {
      const res = await fetchAdminAnalytics();
      setAnalytics(res);
      setAnalyticsLoaded(true);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setWishes([]);
        setSettingsLoaded(false);
        setAnalyticsLoaded(false);
        setAnalytics(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setAnalyticsError(mapAdminError(err));
      }
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    setLoadingSettings(true);
    setSettingsError(null);
    try {
      const res = await fetchAdminSettings();
      setSettings(res.settings);
      setModerationRequired(res.settings.require_moderation);
      setSettingsLoaded(true);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setWishes([]);
        setSettingsLoaded(false);
        setAnalyticsLoaded(false);
        setAnalytics(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setSettingsError(mapAdminError(err));
      }
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  const loadBannedIps = useCallback(async () => {
    setLoadingBannedIps(true);
    setBannedIpsError(null);
    try {
      const res = await fetchAdminBannedIps();
      setBannedIps(res.banned_ips);
      setBannedIpsCount(res.total);
      setBannedIpsLoaded(true);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setWishes([]);
        setSettingsLoaded(false);
        setAnalyticsLoaded(false);
        setAnalytics(null);
        setBannedIps([]);
        setBannedIpsCount(0);
        setBannedIpsLoaded(false);
        setBannedIpsModalOpen(false);
        setBanTargetWish(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setBannedIpsError(mapAdminError(err));
      }
    } finally {
      setLoadingBannedIps(false);
    }
  }, []);

  const loadWishes = useCallback(
    async (status: WishStatus, targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoadingList(true);
        setListError(null);
      }
      try {
        const res = await fetchAdminWishes({ status, page: targetPage, limit: 30 });
        setAuthed(true);
        setCounts(res.counts);
        setHiddenReady(res.hidden_ready ?? true);
        if (typeof res.banned_ips_count === 'number') {
          setBannedIpsCount(res.banned_ips_count);
        }
        setPage(res.page);
        setHasMore(res.has_more);
        setModerationRequired(res.moderation_required);
        setWishes((prev) => (append ? [...prev, ...res.wishes] : res.wishes));
      } catch (err) {
        if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
          setAuthed(false);
          setWishes([]);
          setSettingsLoaded(false);
          setAnalyticsLoaded(false);
          setAnalytics(null);
          setBannedIps([]);
          setBannedIpsCount(0);
          setBannedIpsLoaded(false);
          setBannedIpsModalOpen(false);
          setBanTargetWish(null);
        } else {
          setListError(mapAdminError(err));
        }
      } finally {
        setLoadingList(false);
        setLoadingMore(false);
      }
    },
    [],
  );

  // Check active HttpOnly cookie session on initial load
  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const res = await fetchAdminWishes({ status: 'pending', page: 1, limit: 30 });
        if (!active) return;
        setAuthed(true);
        setCounts(res.counts);
        setHiddenReady(res.hidden_ready ?? true);
        if (typeof res.banned_ips_count === 'number') {
          setBannedIpsCount(res.banned_ips_count);
        }
        setPage(res.page);
        setHasMore(res.has_more);
        setModerationRequired(res.moderation_required);
        setWishes(res.wishes);
        // Preload settings & banned IPs silently so header/rules/badges stay aligned
        try {
          const [sRes, bRes] = await Promise.allSettled([
            fetchAdminSettings(),
            fetchAdminBannedIps(),
          ]);
          if (active && sRes.status === 'fulfilled') {
            setSettings(sRes.value.settings);
            setModerationRequired(sRes.value.settings.require_moderation);
            setSettingsLoaded(true);
          }
          if (active && bRes.status === 'fulfilled') {
            setBannedIps(bRes.value.banned_ips);
            setBannedIpsCount(bRes.value.total);
            setBannedIpsLoaded(true);
          }
        } catch {
          // Will retry when user opens respective panel
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof AdminApiError && err.code !== 'UNAUTHORIZED') {
          setAuthError(mapAdminError(err));
        }
        setAuthed(false);
      } finally {
        if (active) setBootstrapping(false);
      }
    };
    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setAuthError('请输入管理密码。');
      return;
    }
    setLoggingIn(true);
    setAuthError(null);
    try {
      const res = await adminLogin(password);
      setModerationRequired(res.moderation_required);
      setPassword('');
      setAuthed(true);
      setActiveTab('pending');
      await Promise.all([loadWishes('pending', 1, false), loadSettings(), loadBannedIps()]);
    } catch (err) {
      setAuthError(mapAdminError(err));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch {
      // Proceed resetting UI state cleanly
    }
    setAuthed(false);
    setWishes([]);
    setConfirmDeleteId(null);
    setSettingsLoaded(false);
    setSettingsError(null);
    setAnalytics(null);
    setAnalyticsLoaded(false);
    setAnalyticsError(null);
    setWordBankOpen(false);
    setBannedIps([]);
    setBannedIpsCount(0);
    setBannedIpsLoaded(false);
    setBannedIpsError(null);
    setBannedIpsModalOpen(false);
    setBanTargetWish(null);
    setBanModalError(null);
    setAuthError(null);
  };

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setConfirmDeleteId(null);
    setWordBankOpen(false);
    if (tab === 'analytics') {
      void loadAnalytics();
    } else if (tab === 'settings') {
      if (!settingsLoaded) {
        void loadSettings();
      }
    } else {
      void loadWishes(tab, 1, false);
    }
  };

  const handleRefresh = () => {
    if (activeTab === 'analytics') {
      void loadAnalytics();
    } else if (activeTab === 'settings') {
      void loadSettings();
    } else {
      void loadWishes(activeTab, 1, false);
    }
  };

  const persistSettings = useCallback(
    async (patch: Partial<ModerationSettings>, successText: string) => {
      if (savingSettings) return;
      setSavingSettings(true);
      setSettingsError(null);
      try {
        const res = await updateAdminSettings(patch);
        setSettings(res.settings);
        setModerationRequired(res.settings.require_moderation);
        setSettingsLoaded(true);
        flashNotice(successText);
      } catch (err) {
        if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
          setAuthed(false);
          setWishes([]);
          setSettingsLoaded(false);
          setAnalyticsLoaded(false);
          setAnalytics(null);
          setAuthError('登录已过期，请重新登录。');
        } else {
          setSettingsError(mapAdminError(err));
        }
      } finally {
        setSavingSettings(false);
      }
    },
    [flashNotice, savingSettings],
  );

  const handleToggleModeration = (nextRequire: boolean) => {
    if (savingSettings || settings.require_moderation === nextRequire) return;
    void persistSettings(
      { require_moderation: nextRequire },
      nextRequire ? '已切换为「先审后发」' : '已切换为「自动上墙」',
    );
  };

  const handleSelectBlockedAction = (nextAction: BlockedAction) => {
    if (savingSettings || settings.blocked_action === nextAction) return;
    const label = BLOCKED_ACTION_OPTIONS.find((item) => item.key === nextAction)?.label ?? nextAction;
    void persistSettings({ blocked_action: nextAction }, `违禁词处理已设为「${label}」`);
  };

  const handleAddWords = async (rawInput: string): Promise<boolean> => {
    if (savingSettings) return false;
    const rawTokens = rawInput.split(/[,，\n]/);
    const existingKeys = new Set(settings.blocked_words.map((w) => normalizeWordKey(w)));
    const additions: string[] = [];
    let skippedTooLong = 0;

    for (const raw of rawTokens) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (Array.from(trimmed).length > MAX_BLOCKED_WORD_LENGTH) {
        skippedTooLong += 1;
        continue;
      }
      const key = normalizeWordKey(trimmed);
      if (!key || existingKeys.has(key)) continue;
      existingKeys.add(key);
      additions.push(trimmed);
    }

    if (additions.length === 0) {
      setSettingsError(
        skippedTooLong > 0
          ? `单个违禁词请勿超过 ${MAX_BLOCKED_WORD_LENGTH} 字。`
          : '未发现可添加的新词（可能为空、纯标点或已存在）。',
      );
      return false;
    }

    const nextList = [...settings.blocked_words, ...additions];
    if (nextList.length > MAX_BLOCKED_WORDS) {
      setSettingsError(`违禁词数量上限为 ${MAX_BLOCKED_WORDS} 个，请先精简后再添加。`);
      return false;
    }

    setSavingSettings(true);
    setSettingsError(null);
    try {
      const res = await updateAdminSettings({ blocked_words: nextList });
      setSettings(res.settings);
      setModerationRequired(res.settings.require_moderation);
      setSettingsLoaded(true);
      flashNotice(`已添加 ${additions.length} 个违禁词`);
      return true;
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setWordBankOpen(false);
        setWishes([]);
        setSettingsLoaded(false);
        setAnalyticsLoaded(false);
        setAnalytics(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setSettingsError(mapAdminError(err));
      }
      return false;
    } finally {
      setSavingSettings(false);
    }
  };

  const handleEditWord = async (oldWord: string, nextRaw: string): Promise<boolean> => {
    if (savingSettings) return false;
    const trimmed = nextRaw.trim();
    if (!trimmed) {
      setSettingsError('违禁词不能为空。');
      return false;
    }
    if (Array.from(trimmed).length > MAX_BLOCKED_WORD_LENGTH) {
      setSettingsError(`单个违禁词请勿超过 ${MAX_BLOCKED_WORD_LENGTH} 字。`);
      return false;
    }
    const nextKey = normalizeWordKey(trimmed);
    if (!nextKey) {
      setSettingsError('违禁词不能仅为标点或空白字符。');
      return false;
    }
    if (trimmed === oldWord) {
      setSettingsError(null);
      return true;
    }
    const otherKeys = new Set(
      settings.blocked_words.filter((item) => item !== oldWord).map((item) => normalizeWordKey(item)),
    );
    if (otherKeys.has(nextKey)) {
      setSettingsError('词库中已存在相同或等价词条。');
      return false;
    }

    const nextList = settings.blocked_words.map((item) => (item === oldWord ? trimmed : item));
    setSavingSettings(true);
    setSettingsError(null);
    try {
      const res = await updateAdminSettings({ blocked_words: nextList });
      setSettings(res.settings);
      setModerationRequired(res.settings.require_moderation);
      setSettingsLoaded(true);
      flashNotice('已更新 1 个违禁词');
      return true;
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setWordBankOpen(false);
        setWishes([]);
        setSettingsLoaded(false);
        setAnalyticsLoaded(false);
        setAnalytics(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setSettingsError(mapAdminError(err));
      }
      return false;
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRemoveWord = (targetWord: string) => {
    if (savingSettings) return;
    const nextList = settings.blocked_words.filter((item) => item !== targetWord);
    void persistSettings({ blocked_words: nextList }, '已移除 1 个违禁词');
  };

  const clearSettingsError = useCallback(() => {
    setSettingsError(null);
  }, []);

  const handleCloseWordBank = useCallback(() => {
    setSettingsError(null);
    setWordBankOpen(false);
  }, []);

  const handleApprove = async (item: AdminWishItem) => {
    if (busyId !== null) return;
    setBusyId(item.id);
    setListError(null);
    setConfirmDeleteId(null);
    try {
      await approveAdminWish(item.id);
      setWishes((prev) => removeWishAndReindex(prev, item));
      setCounts((prev) => ({
        ...prev,
        [item.status]: Math.max(0, prev[item.status] - 1),
        approved: item.status === 'approved' ? prev.approved : prev.approved + 1,
      }));
      flashNotice(`已通过 ${formatAdminWishLabel(item)}`);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setWishes([]);
        setSettingsLoaded(false);
        setAnalyticsLoaded(false);
        setAnalytics(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setListError(mapAdminError(err));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleHide = async (item: AdminWishItem) => {
    if (busyId !== null) return;
    setBusyId(item.id);
    setListError(null);
    setConfirmDeleteId(null);
    try {
      await hideAdminWish(item.id);
      setWishes((prev) => removeWishAndReindex(prev, item));
      setCounts((prev) => ({
        ...prev,
        [item.status]: Math.max(0, prev[item.status] - 1),
        hidden: item.status === 'hidden' ? prev.hidden : prev.hidden + 1,
      }));
      flashNotice(`已隐藏 ${formatAdminWishLabel(item)}，可在「已隐藏」中二审`);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setWishes([]);
        setSettingsLoaded(false);
        setAnalyticsLoaded(false);
        setAnalytics(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setListError(mapAdminError(err));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (item: AdminWishItem) => {
    if (busyId !== null) return;
    setBusyId(item.id);
    setListError(null);
    setConfirmDeleteId(null);
    try {
      await restoreAdminWish(item.id);
      setWishes((prev) => removeWishAndReindex(prev, item));
      setCounts((prev) => ({
        ...prev,
        [item.status]: Math.max(0, prev[item.status] - 1),
        approved: item.status === 'approved' ? prev.approved : prev.approved + 1,
      }));
      flashNotice(`已恢复公开 ${formatAdminWishLabel(item)}`);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setWishes([]);
        setSettingsLoaded(false);
        setAnalyticsLoaded(false);
        setAnalytics(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setListError(mapAdminError(err));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: AdminWishItem) => {
    if (busyId !== null) return;
    setBusyId(item.id);
    setListError(null);
    try {
      await deleteAdminWish(item.id);
      setWishes((prev) => removeWishAndReindex(prev, item));
      setCounts((prev) => ({
        ...prev,
        [item.status]: Math.max(0, prev[item.status] - 1),
      }));
      setConfirmDeleteId(null);
      flashNotice(`已彻底删除 ${formatAdminWishLabel(item)}`);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setListError(mapAdminError(err));
      }
    } finally {
      setBusyId(null);
    }
  };

  const clearBannedIpsError = useCallback(() => {
    setBannedIpsError(null);
  }, []);

  const clearBanModalError = useCallback(() => {
    setBanModalError(null);
  }, []);

  const handleCloseBannedIpsModal = useCallback(() => {
    setBannedIpsError(null);
    setBannedIpsModalOpen(false);
  }, []);

  const handleCloseBanConfirmModal = useCallback(() => {
    if (banSubmitting) return;
    setBanModalError(null);
    setBanTargetWish(null);
  }, [banSubmitting]);

  const upsertBannedState = useCallback((entry: BannedIpItem) => {
    setBannedIps((prev) => {
      const exists = prev.some((item) => item.ip === entry.ip);
      const next = [entry, ...prev.filter((item) => item.ip !== entry.ip)];
      if (!exists) {
        setBannedIpsCount((count) => Math.max(count + 1, next.length));
      } else {
        setBannedIpsCount(next.length);
      }
      return next;
    });
    setBannedIpsLoaded(true);
    setWishes((prev) =>
      prev.map((w) => (w.client_ip === entry.ip ? { ...w, is_ip_banned: true } : w)),
    );
  }, []);

  const handleBanManualIp = async (ip: string, reason: string): Promise<boolean> => {
    if (banSubmitting) return false;
    setBanSubmitting(true);
    setBannedIpsError(null);
    try {
      const res = await banAdminIp({ ip, reason });
      upsertBannedState(res.banned);
      flashNotice(`已永久封禁 ${res.banned.ip}`);
      return true;
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setBannedIpsModalOpen(false);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setBannedIpsError(mapAdminError(err));
      }
      return false;
    } finally {
      setBanSubmitting(false);
    }
  };

  const handleBanFromWish = async (params: {
    ip: string;
    reason: string;
    wishId: number;
    wishAction: AdminBanWishAction;
  }): Promise<void> => {
    if (banSubmitting) return;
    setBanSubmitting(true);
    setBanModalError(null);
    const targetWish = wishes.find((w) => w.id === params.wishId) ?? banTargetWish;
    try {
      const res = await banAdminIp({
        ip: params.ip,
        reason: params.reason,
        wish_id: params.wishId,
        wish_action: params.wishAction,
      });
      upsertBannedState(res.banned);

      let suffix = '';
      if (res.wish_result?.action === 'hide' && res.wish_result.ok && targetWish) {
        setWishes((prev) => removeWishAndReindex(prev, targetWish));
        setCounts((prev) => ({
          ...prev,
          [targetWish.status]: Math.max(0, prev[targetWish.status] - 1),
          hidden: targetWish.status === 'hidden' ? prev.hidden : prev.hidden + 1,
        }));
        suffix = '，并已隐藏该条留言';
      } else if (res.wish_result?.action === 'delete' && res.wish_result.ok && targetWish) {
        setWishes((prev) => removeWishAndReindex(prev, targetWish));
        setCounts((prev) => ({
          ...prev,
          [targetWish.status]: Math.max(0, prev[targetWish.status] - 1),
        }));
        suffix = '，并已删除该条留言';
      }

      setBanTargetWish(null);
      flashNotice(`已永久封禁 ${res.banned.ip}${suffix}`);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setBanTargetWish(null);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setBanModalError(mapAdminError(err));
      }
    } finally {
      setBanSubmitting(false);
    }
  };

  const handleUnbanIp = async (ip: string): Promise<void> => {
    if (unbanningIp !== null) return;
    setUnbanningIp(ip);
    setBannedIpsError(null);
    try {
      await unbanAdminIp(ip);
      setBannedIps((prev) => {
        const next = prev.filter((item) => item.ip !== ip);
        setBannedIpsCount(next.length);
        return next;
      });
      setWishes((prev) =>
        prev.map((w) => (w.client_ip === ip ? { ...w, is_ip_banned: false } : w)),
      );
      flashNotice(`已解除封禁 ${ip}`);
    } catch (err) {
      if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
        setAuthed(false);
        setBannedIpsModalOpen(false);
        setAuthError('登录已过期，请重新登录。');
      } else {
        setBannedIpsError(mapAdminError(err));
      }
    } finally {
      setUnbanningIp(null);
    }
  };

  if (bootstrapping) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-[#F4FAFC] px-4 text-[#48697B]">
        <div className="flex items-center gap-2 text-[13px] tracking-[0.08em]">
          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          <span>正在验证审核会话</span>
        </div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex min-h-[100svh] flex-col items-center justify-center bg-[#F4FAFC] px-4 py-10 text-[#0F2638]">
        <div className="w-full max-w-sm rounded-[8px] border border-[#147FA8]/20 bg-white p-6 shadow-[0_14px_34px_-22px_rgba(15,38,56,0.22)] sm:p-7">
          <div className="mb-5 flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#147FA8]/25 bg-[#EEF7FA] text-[#147FA8]">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <div>
              <p className="font-editorial-meta text-[10px] font-medium tracking-[0.2em] text-[#6A8E9E] uppercase">
                05.15 / ADMIN
              </p>
              <h1 className="font-editorial-serif text-[19px] font-normal tracking-[0.06em] text-[#0F2638]">
                留言审核后台
              </h1>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              void handleLogin(e);
            }}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="admin-password-input"
                className="mb-1.5 block text-[12px] font-medium tracking-[0.05em] text-[#48697B]"
              >
                管理密码
              </label>
              <input
                id="admin-password-input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setAuthError(null);
                }}
                placeholder="请输入密码"
                className="min-h-[48px] w-full rounded-[6px] border border-[#147FA8]/24 bg-[#F9FCFD] px-3.5 text-[15px] text-[#0F2638] placeholder:text-[#8CA3AE] focus:border-[#147FA8] focus:outline-none"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3 py-2 text-[12px] leading-relaxed text-[#9E4553]"
              >
                {authError}
              </p>
            )}

            <button
              id="admin-login-btn"
              type="submit"
              disabled={loggingIn}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0F2638] px-6 text-[13px] font-medium tracking-[0.1em] text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loggingIn ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <Lock className="h-4 w-4" strokeWidth={1.5} />
              )}
              <span>{loggingIn ? '验证中' : '登录审核台'}</span>
            </button>
          </form>

          <div className="mt-5 border-t border-[#147FA8]/12 pt-4 text-center">
            <a
              href="/"
              className="inline-flex min-h-[36px] items-center gap-1.5 text-[12px] tracking-[0.06em] text-[#48697B] transition-colors hover:text-[#147FA8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>返回首页</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const maxDailyPv = analytics
    ? Math.max(1, ...analytics.daily.map((d) => d.pv))
    : 1;
  const recentDailyRows = analytics ? [...analytics.daily].reverse() : [];
  const countryTotalPv = analytics?.total.pv ?? 0;
  const sourceTotalPv = analytics?.total.pv ?? 0;

  return (
    <div className="min-h-[100svh] bg-[#F4FAFC] pb-16 text-[#0F2638]">
      {/* Sticky compact mobile header */}
      <header className="sticky top-0 z-30 border-b border-[#147FA8]/16 bg-[#F4FAFC]/96">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-editorial-meta whitespace-nowrap text-[11px] font-medium tracking-[0.16em] text-[#0F2638]">
              05.15 / ADMIN
            </span>
            <span
              className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-[0.04em] ${
                moderationRequired
                  ? 'border-[#147FA8]/30 bg-[#E6F4FA] text-[#147FA8]'
                  : 'border-[#C8B9DF] bg-[#F4F0FA] text-[#5D4C7C]'
              }`}
            >
              {moderationRequired ? '先审后发' : '自动上墙'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleRefresh}
              aria-label={
                activeTab === 'analytics'
                  ? '刷新访问数据'
                  : activeTab === 'settings'
                    ? '刷新规则设置'
                    : '刷新列表'
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#147FA8]/20 bg-white text-[#48697B] transition-colors hover:border-[#147FA8] hover:text-[#147FA8]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  activeTab === 'analytics'
                    ? loadingAnalytics
                      ? 'animate-spin'
                      : ''
                    : activeTab === 'settings'
                      ? loadingSettings || savingSettings
                        ? 'animate-spin'
                        : ''
                      : loadingList
                        ? 'animate-spin'
                        : ''
                }`}
                strokeWidth={1.5}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                void handleLogout();
              }}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[#147FA8]/20 bg-white px-3 text-[11px] font-medium text-[#48697B] transition-colors hover:border-[#0F2638] hover:text-[#0F2638]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>退出</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-4">
        {/* Compact IP Blacklist Entry Card */}
        <div className="font-system-prose mb-3 flex items-center justify-between gap-3 rounded-[8px] border border-[#147FA8]/18 bg-white px-3.5 py-2.5 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)]">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E8B2BA]/80 bg-[#FDF1F3] text-[#B44658]">
              <ShieldBan className="h-3.5 w-3.5" strokeWidth={1.6} />
            </span>
            <span className="truncate text-[13px] font-medium text-[#0F2638]">
              IP 黑名单管理
            </span>
            <span
              id="admin-banned-ips-count-badge"
              className={`font-editorial-num shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] leading-none ${
                bannedIpsCount > 0
                  ? 'border-[#E8B2BA] bg-[#FDF1F3] text-[#9E4553]'
                  : 'border-[#147FA8]/18 bg-[#F4FAFC] text-[#6A8E9E]'
              }`}
            >
              已封 {bannedIpsCount} 个
            </span>
          </div>

          <button
            id="admin-open-banned-ips-btn"
            type="button"
            onClick={() => {
              setBannedIpsError(null);
              setBannedIpsModalOpen(true);
              void loadBannedIps();
            }}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full border border-[#147FA8]/26 bg-[#F4FAFC] px-3.5 text-[12px] font-medium text-[#0F2638] transition-colors hover:border-[#147FA8] hover:bg-[#EAF6FB] hover:text-[#147FA8]"
          >
            <span>管理</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          </button>
        </div>

        {/* Status, Analytics & Settings Tabs */}
        <div
          role="tablist"
          aria-label="审核后台分类"
          className="font-system-prose mb-4 grid grid-cols-4 gap-1.5 sm:grid-cols-6 sm:gap-2"
        >
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab.key;
            const isHiddenAlert = !active && tab.key === 'hidden' && counts.hidden > 0;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                data-tab={tab.key}
                aria-selected={active}
                aria-label={`${tab.label} (${counts[tab.key]})`}
                onClick={() => handleSelectTab(tab.key)}
                className={`col-span-1 flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-[8px] border px-1 py-1 text-[11.5px] font-medium transition-colors sm:min-h-[44px] sm:flex-row sm:gap-1 sm:px-2 sm:text-[12px] ${
                  active
                    ? 'border-[#147FA8] bg-[#0F2638] text-white'
                    : isHiddenAlert
                      ? 'border-[#D9BE89] bg-[#FDF9F0] text-[#7D5513] hover:border-[#C7A45E]'
                      : 'border-[#147FA8]/18 bg-white text-[#48697B] hover:border-[#147FA8]/50'
                }`}
              >
                <span className="whitespace-nowrap">{tab.label}</span>
                <span
                  className={`font-editorial-num rounded-full px-1.5 py-0.5 text-[10px] leading-none sm:text-[11px] ${
                    active
                      ? 'bg-white/18 text-white'
                      : isHiddenAlert
                        ? 'bg-[#F5E7C8] text-[#7D5513]'
                        : 'bg-[#EEF7FA] text-[#48697B]'
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            role="tab"
            data-tab="analytics"
            aria-selected={activeTab === 'analytics'}
            onClick={() => handleSelectTab('analytics')}
            className={`col-span-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-[8px] border px-2 py-1 text-[12px] font-medium transition-colors sm:col-span-1 sm:text-[12px] ${
              activeTab === 'analytics'
                ? 'border-[#147FA8] bg-[#0F2638] text-white'
                : 'border-[#147FA8]/18 bg-white text-[#48697B] hover:border-[#147FA8]/50'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span className="whitespace-nowrap">访问数据</span>
          </button>

          <button
            type="button"
            role="tab"
            data-tab="settings"
            aria-selected={activeTab === 'settings'}
            onClick={() => handleSelectTab('settings')}
            className={`col-span-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-[8px] border px-2 py-1 text-[12px] font-medium transition-colors sm:col-span-1 sm:text-[12px] ${
              activeTab === 'settings'
                ? 'border-[#147FA8] bg-[#0F2638] text-white'
                : 'border-[#147FA8]/18 bg-white text-[#48697B] hover:border-[#147FA8]/50'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span className="whitespace-nowrap">规则设置</span>
          </button>
        </div>

        {notice && (
          <div
            role="status"
            className="mb-3 rounded-[6px] border border-[#7CC8E8]/50 bg-[#EAF6FB] px-3.5 py-2 text-[12px] text-[#0F2638]"
          >
            {notice}
          </div>
        )}

        {activeTab === 'analytics' ? (
          <div className="space-y-4">
            {analyticsError && (
              <div
                role="alert"
                className="rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#9E4553]"
              >
                {analyticsError}
              </div>
            )}

            {analytics && !analytics.table_ready && (
              <div
                role="status"
                className="rounded-[6px] border border-[#D8C9A8] bg-[#FCF8EE] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#6E5C34]"
              >
                尚未检测到统计表 visit_daily_stats，请先在 Cloudflare D1 控制台执行建表 SQL，刷新后即可查看实时访问数据。
              </div>
            )}

            {loadingAnalytics && !analyticsLoaded ? (
              <div className="flex min-h-[200px] items-center justify-center gap-2 text-[13px] text-[#6A8E9E]">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                <span>正在加载访问数据</span>
              </div>
            ) : analytics ? (
              <>
                {/* 1. Top 4-Grid Overview */}
                <section
                  aria-label="访问数据概览"
                  className="grid grid-cols-2 gap-2.5 sm:gap-3"
                >
                  <div className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)]">
                    <p className="text-[11.5px] text-[#6A8E9E]">今日访问（PV）</p>
                    <p className="font-editorial-num mt-1.5 text-[28px] leading-none font-normal text-[#0F2638] tabular-nums">
                      {analytics.today.pv.toLocaleString()}
                    </p>
                    <p className="font-editorial-num mt-2 text-[10.5px] text-[#7B9AA8]">
                      {analytics.today.date}
                    </p>
                  </div>

                  <div className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)]">
                    <p className="text-[11.5px] text-[#6A8E9E]">今日访客（UV）</p>
                    <p className="font-editorial-num mt-1.5 text-[28px] leading-none font-normal text-[#147FA8] tabular-nums">
                      {analytics.today.uv.toLocaleString()}
                    </p>
                    <p className="font-editorial-num mt-2 text-[10.5px] text-[#7B9AA8]">
                      {analytics.today.date}
                    </p>
                  </div>

                  <div className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)]">
                    <p className="text-[11.5px] text-[#6A8E9E]">累计访问（PV）</p>
                    <p className="font-editorial-num mt-1.5 text-[28px] leading-none font-normal text-[#0F2638] tabular-nums">
                      {analytics.total.pv.toLocaleString()}
                    </p>
                    <p className="mt-2 text-[10.5px] text-[#7B9AA8]">全站累计</p>
                  </div>

                  <div className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)]">
                    <p className="text-[11.5px] text-[#6A8E9E]">累计访客（UV）</p>
                    <p className="font-editorial-num mt-1.5 text-[28px] leading-none font-normal text-[#5D4C7C] tabular-nums">
                      {analytics.total.uv.toLocaleString()}
                    </p>
                    <p className="mt-2 text-[10.5px] text-[#7B9AA8]">按日去重累加</p>
                  </div>
                </section>

                {/* 2. Country / Region Ranking */}
                <section className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-editorial-serif text-[16px] font-medium tracking-[0.04em] text-[#0F2638]">
                      国家/地区分布
                    </h2>
                    <span className="text-[11px] text-[#7B9AA8]">前 10</span>
                  </div>

                  {analytics.countries.length === 0 ? (
                    <p className="mt-3 rounded-[6px] border border-dashed border-[#147FA8]/22 bg-[#F9FCFD] px-4 py-6 text-center text-[12.5px] text-[#6A8E9E]">
                      暂无地区统计记录
                    </p>
                  ) : (
                    <div className="mt-3.5 space-y-3">
                      {analytics.countries.map((row) => {
                        const widthPct =
                          countryTotalPv > 0 ? Math.min(100, (row.pv / countryTotalPv) * 100) : 0;
                        return (
                          <div key={row.country}>
                            <div className="flex items-center justify-between gap-2 text-[12.5px]">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className="truncate font-medium text-[#0F2638]">
                                  {formatCountryLabel(row.country)}
                                </span>
                                <span className="font-editorial-meta shrink-0 rounded-[4px] bg-[#EEF7FA] px-1.5 py-0.5 text-[10px] text-[#6A8E9E]">
                                  {row.country}
                                </span>
                              </div>
                              <div className="font-editorial-num shrink-0 text-[11.5px] text-[#48697B] tabular-nums">
                                <span className="font-medium text-[#0F2638]">{row.pv.toLocaleString()}</span>
                                <span className="mx-1 text-[#A4B9C3]">/</span>
                                <span>{row.uv.toLocaleString()} UV</span>
                                <span className="ml-2 inline-block min-w-[34px] text-right text-[#6A8E9E]">
                                  {formatSharePct(row.pv, countryTotalPv)}
                                </span>
                              </div>
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEF7FA]">
                              <div
                                className="h-full rounded-full bg-[#147FA8] transition-all duration-300"
                                style={{ width: `${Math.max(row.pv > 0 ? 2 : 0, widthPct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 3. Traffic Source Ranking */}
                <section className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-editorial-serif text-[16px] font-medium tracking-[0.04em] text-[#0F2638]">
                      流量来源分布
                    </h2>
                    <span className="text-[11px] text-[#7B9AA8]">PV / UV</span>
                  </div>

                  {analytics.sources.length === 0 ? (
                    <p className="mt-3 rounded-[6px] border border-dashed border-[#147FA8]/22 bg-[#F9FCFD] px-4 py-6 text-center text-[12.5px] text-[#6A8E9E]">
                      暂无来源统计记录
                    </p>
                  ) : (
                    <div className="mt-3.5 space-y-3">
                      {analytics.sources.map((row) => {
                        const widthPct =
                          sourceTotalPv > 0 ? Math.min(100, (row.pv / sourceTotalPv) * 100) : 0;
                        return (
                          <div key={row.source}>
                            <div className="flex items-center justify-between gap-2 text-[12.5px]">
                              <span className="min-w-0 truncate font-medium text-[#0F2638]">
                                {formatSourceLabel(row.source)}
                              </span>
                              <div className="font-editorial-num shrink-0 text-[11.5px] text-[#48697B] tabular-nums">
                                <span className="font-medium text-[#0F2638]">{row.pv.toLocaleString()}</span>
                                <span className="mx-1 text-[#A4B9C3]">/</span>
                                <span>{row.uv.toLocaleString()} UV</span>
                                <span className="ml-2 inline-block min-w-[34px] text-right text-[#6A8E9E]">
                                  {formatSharePct(row.pv, sourceTotalPv)}
                                </span>
                              </div>
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F4F0FA]">
                              <div
                                className="h-full rounded-full bg-[#7F6BA6] transition-all duration-300"
                                style={{ width: `${Math.max(row.pv > 0 ? 2 : 0, widthPct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 4. Recent 14 Days Trend */}
                <section className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-editorial-serif text-[16px] font-medium tracking-[0.04em] text-[#0F2638]">
                      最近 14 天趋势
                    </h2>
                    <div className="flex items-center gap-2.5 text-[10.5px] text-[#6A8E9E]">
                      <span className="inline-flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full bg-[#7CC8E8]" />
                        PV
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-full bg-[#147FA8]" />
                        UV
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    {recentDailyRows.map((row) => {
                      const pvPct = Math.min(100, (row.pv / maxDailyPv) * 100);
                      const uvPct = Math.min(100, (row.uv / maxDailyPv) * 100);
                      const isToday = row.date === analytics.today.date;
                      return (
                        <div
                          key={row.date}
                          className="flex items-center gap-2.5 text-[12px]"
                        >
                          <div className="flex w-[74px] shrink-0 items-center gap-1">
                            <span
                              className={`font-editorial-num tabular-nums ${
                                isToday ? 'font-medium text-[#147FA8]' : 'text-[#48697B]'
                              }`}
                            >
                              {formatMonthDay(row.date)}
                            </span>
                            {isToday && (
                              <span className="rounded-[3px] bg-[#E6F4FA] px-1 py-0.5 text-[9.5px] leading-none text-[#147FA8]">
                                今日
                              </span>
                            )}
                          </div>
                          <div className="relative h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[#EEF7FA]">
                            {row.pv > 0 && (
                              <div
                                className="absolute inset-y-0 left-0 rounded-full bg-[#7CC8E8]"
                                style={{ width: `${Math.max(2, pvPct)}%` }}
                              />
                            )}
                            {row.uv > 0 && (
                              <div
                                className="absolute inset-y-0 left-0 rounded-full bg-[#147FA8]"
                                style={{ width: `${Math.max(2, uvPct)}%` }}
                              />
                            )}
                          </div>
                          <div className="font-editorial-num w-[68px] shrink-0 text-right text-[11.5px] text-[#48697B] tabular-nums">
                            <span className="font-medium text-[#0F2638]">{row.pv}</span>
                            <span className="mx-1 text-[#A4B9C3]">/</span>
                            <span>{row.uv}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-4 border-t border-[#147FA8]/10 pt-3 text-[11px] leading-relaxed text-[#7B9AA8]">
                    按日本标准时间（UTC+9）每日聚合，自动过滤常见爬虫与预览抓取，不存储原始 IP 地址。
                  </p>
                </section>
              </>
            ) : null}
          </div>
        ) : activeTab === 'settings' ? (
          <div className="space-y-4">
            {settingsError && (
              <div
                role="alert"
                className="rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#9E4553]"
              >
                {settingsError}
              </div>
            )}

            {loadingSettings && !settingsLoaded ? (
              <div className="flex min-h-[200px] items-center justify-center gap-2 text-[13px] text-[#6A8E9E]">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                <span>正在加载规则配置</span>
              </div>
            ) : (
              <>
                {/* 1. Moderation Mode Card */}
                <section className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)] sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-editorial-serif text-[16px] font-medium tracking-[0.04em] text-[#0F2638]">
                        审核模式
                      </h2>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-[#6A8E9E]">
                        修改后立即持久化至 D1，对后续提交即时生效。
                      </p>
                    </div>
                    {savingSettings && (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#147FA8]" strokeWidth={1.5} />
                    )}
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={savingSettings}
                      onClick={() => handleToggleModeration(true)}
                      className={`flex min-h-[56px] flex-col items-start justify-center rounded-[8px] border px-3.5 py-2.5 text-left transition-colors disabled:opacity-60 ${
                        settings.require_moderation
                          ? 'border-[#147FA8] bg-[#EEF7FA] text-[#0F2638]'
                          : 'border-[#147FA8]/18 bg-[#F9FCFD] text-[#48697B] hover:border-[#147FA8]/45'
                      }`}
                    >
                      <span className="flex w-full items-center justify-between gap-2 text-[13px] font-medium">
                        <span>先审后发</span>
                        {settings.require_moderation && (
                          <Check className="h-4 w-4 text-[#147FA8]" strokeWidth={1.5} />
                        )}
                      </span>
                      <span className="mt-0.5 text-[11px] leading-snug text-[#6A8E9E]">
                        新留言进入待审核，通过后公开上墙。
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={savingSettings}
                      onClick={() => handleToggleModeration(false)}
                      className={`flex min-h-[56px] flex-col items-start justify-center rounded-[8px] border px-3.5 py-2.5 text-left transition-colors disabled:opacity-60 ${
                        !settings.require_moderation
                          ? 'border-[#8C78B3] bg-[#F4F0FA] text-[#0F2638]'
                          : 'border-[#147FA8]/18 bg-[#F9FCFD] text-[#48697B] hover:border-[#147FA8]/45'
                      }`}
                    >
                      <span className="flex w-full items-center justify-between gap-2 text-[13px] font-medium">
                        <span>自动上墙（仅拦屏蔽词）</span>
                        {!settings.require_moderation && (
                          <Check className="h-4 w-4 text-[#5D4C7C]" strokeWidth={1.5} />
                        )}
                      </span>
                      <span className="mt-0.5 text-[11px] leading-snug text-[#6A8E9E]">
                        未命中屏蔽词的留言直接公开展示。
                      </span>
                    </button>
                  </div>
                </section>

                {/* 2. Blocked Word Action Card */}
                <section className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)] sm:p-5">
                  <h2 className="font-editorial-serif text-[16px] font-medium tracking-[0.04em] text-[#0F2638]">
                    违禁词处理方式
                  </h2>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#6A8E9E]">
                    选择当昵称或正文命中屏蔽词时的系统响应策略。任何策略均不暴露具体命中词。
                  </p>

                  <div className="mt-3.5 space-y-2">
                    {BLOCKED_ACTION_OPTIONS.map((option) => {
                      const active = settings.blocked_action === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          disabled={savingSettings}
                          onClick={() => handleSelectBlockedAction(option.key)}
                          className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-[8px] border px-3.5 py-2.5 text-left transition-colors disabled:opacity-60 ${
                            active
                              ? 'border-[#147FA8] bg-[#EEF7FA] text-[#0F2638]'
                              : 'border-[#147FA8]/18 bg-[#F9FCFD] text-[#48697B] hover:border-[#147FA8]/45'
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block text-[13px] font-medium text-[#0F2638]">
                              {option.label}
                            </span>
                            <span className="mt-0.5 block text-[11px] leading-snug text-[#6A8E9E]">
                              {option.desc}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#147FA8] bg-[#147FA8] text-white'
                                : 'border-[#147FA8]/30 bg-white'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" strokeWidth={2} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Blocked Words Bank Entry Card (zero word text rendered on main page) */}
                <section className="font-system-prose rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)] sm:p-5">
                  <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#147FA8]/20 bg-[#EEF7FA] text-[#147FA8]">
                          <ShieldAlert className="h-4 w-4" strokeWidth={1.5} />
                        </span>
                        <h2 className="text-[15.5px] font-medium tracking-[0.03em] text-[#0F2638]">
                          违禁词库管理
                        </h2>
                        <span
                          className={`font-editorial-num rounded-full border px-2.5 py-0.5 text-[11px] ${
                            settings.blocked_words.length > 0
                              ? 'border-[#147FA8]/25 bg-[#EEF7FA] text-[#147FA8]'
                              : 'border-[#147FA8]/18 bg-[#F9FCFD] text-[#6A8E9E]'
                          }`}
                        >
                          {settings.blocked_words.length > 0
                            ? `已启用 · ${settings.blocked_words.length} 条`
                            : '暂未配置 · 0 条'}
                        </span>
                      </div>
                      <p className="mt-2 text-[11.5px] leading-relaxed text-[#6A8E9E]">
                        词条内容默认隐藏，点击进入独立窗口查看、新增、修改或删除。
                      </p>
                    </div>

                    <button
                      id="admin-open-wordbank-btn"
                      type="button"
                      onClick={() => {
                        setSettingsError(null);
                        setWordBankOpen(true);
                        if (!settingsLoaded && !loadingSettings) {
                          void loadSettings();
                        }
                      }}
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#147FA8]/28 bg-[#F4FAFC] px-5 text-[12.5px] font-medium text-[#0F2638] transition-colors hover:border-[#147FA8] hover:bg-[#EAF6FB] hover:text-[#147FA8]"
                    >
                      <span>进入管理</span>
                      <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    </button>
                  </div>
                </section>
              </>
            )}
          </div>
        ) : (
          <>
            {activeTab === 'hidden' && !hiddenReady && (
              <div
                role="status"
                className="font-system-prose mb-3 rounded-[6px] border border-[#D8C9A8] bg-[#FCF8EE] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#6E5C34]"
              >
                尚未检测到 wishes.is_hidden 字段，请先在 Cloudflare D1 控制台执行增量迁移 SQL，完成后即可使用「隐藏 / 恢复公开」功能。
              </div>
            )}

            {listError && (
              <div
                role="alert"
                className="font-system-prose mb-3 rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 py-2.5 text-[12px] text-[#9E4553]"
              >
                {listError}
              </div>
            )}

            {loadingList ? (
              <div className="flex min-h-[200px] items-center justify-center gap-2 text-[13px] text-[#6A8E9E]">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                <span>正在加载留言</span>
              </div>
            ) : wishes.length === 0 ? (
              <div className="rounded-[8px] border border-dashed border-[#147FA8]/24 bg-white/80 px-5 py-12 text-center">
                <p className="font-editorial-serif text-[15px] text-[#48697B]">
                  当前分类暂无留言
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {wishes.map((item) => {
                  const isBusy = busyId === item.id;
                  const confirmingDelete = confirmDeleteId === item.id;
                  const wishLabel = formatAdminWishLabel(item);
                  return (
                    <article
                      key={item.id}
                      data-wish-id={item.id}
                      className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)]"
                    >
                      {/* Top metadata row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#147FA8]/10 pb-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`font-editorial-num text-[12px] font-medium ${
                              item.status === 'approved' ? 'text-[#147FA8]' : 'text-[#6A8E9E]'
                            }`}
                          >
                            {wishLabel}
                          </span>
                          <span className="font-editorial-meta rounded-full border border-[#147FA8]/18 bg-[#F4FAFC] px-2 py-0.5 text-[10px] text-[#48697B]">
                            {SKIN_LABELS[item.skin]}
                          </span>
                          {item.is_capsule && (
                            <span className="rounded-full border border-[#C8B9DF] bg-[#F4F0FA] px-2 py-0.5 text-[10px] text-[#5D4C7C]">
                              时间胶囊
                            </span>
                          )}
                          {item.status === 'hidden' && (
                            <span
                              data-status-badge="hidden"
                              className="font-system-prose inline-flex items-center gap-1 rounded-full border border-[#D9BE89] bg-[#FDF6E7] px-2 py-0.5 text-[10px] font-medium text-[#7D5513]"
                            >
                              <EyeOff className="h-3 w-3 shrink-0" strokeWidth={1.5} />
                              <span>已隐藏</span>
                            </span>
                          )}
                        </div>
                        <span className="font-editorial-num text-[11px] text-[#7B9AA8]">
                          {formatJstDateTime(item.created_at)}
                        </span>
                      </div>

                      {/* Body */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <p
                          className={`text-[13px] font-medium ${
                            isWishAnonymous(item) ? 'text-[#48697B]' : 'text-[#0F2638]'
                          }`}
                        >
                          {resolveWishAuthor(item, 'zh')}
                        </p>
                        <span className="font-system-prose inline-flex max-w-full items-center gap-1 rounded-[4px] border border-[#147FA8]/14 bg-[#F4FAFC] px-2 py-0.5 text-[11px] text-[#48697B]">
                          <span className="shrink-0 text-[#7B9AA8]">IP:</span>
                          <span
                            className={`break-all ${
                              item.client_ip ? 'font-mono text-[#28485C]' : 'text-[#8CA3AE]'
                            }`}
                          >
                            {item.client_ip || '未知'}
                          </span>
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line break-words text-[13.5px] leading-[1.8] text-[#28485C]">
                        {item.message}
                      </p>

                      {/* Actions */}
                      <div className="font-system-prose mt-4 flex flex-wrap items-center gap-2 border-t border-[#147FA8]/10 pt-3">
                        {confirmingDelete ? (
                          <div className="flex w-full items-center gap-2">
                            <button
                              type="button"
                              data-action="confirm-delete"
                              data-wish-id={item.id}
                              aria-label={`确认删除留言 ${wishLabel}`}
                              disabled={isBusy}
                              onClick={() => {
                                void handleDelete(item);
                              }}
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#B44658] px-4 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-55"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                              )}
                              <span>确认删除</span>
                            </button>
                            <button
                              type="button"
                              data-action="cancel-delete"
                              data-wish-id={item.id}
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#147FA8]/20 bg-white px-4 text-[12px] text-[#48697B]"
                            >
                              取消
                            </button>
                          </div>
                        ) : (
                          <>
                            {item.status === 'hidden' ? (
                              <button
                                type="button"
                                data-action="restore"
                                data-wish-id={item.id}
                                aria-label={`恢复公开留言 ${wishLabel}`}
                                disabled={isBusy}
                                onClick={() => {
                                  void handleRestore(item);
                                }}
                                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#147FA8] px-4 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-55"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                                ) : (
                                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                                )}
                                <span>恢复公开</span>
                              </button>
                            ) : (
                              <>
                                {item.status !== 'approved' && (
                                  <button
                                    type="button"
                                    data-action="approve"
                                    data-wish-id={item.id}
                                    aria-label={`通过留言 ${wishLabel}`}
                                    disabled={isBusy}
                                    onClick={() => {
                                      void handleApprove(item);
                                    }}
                                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#147FA8] px-4 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-55"
                                  >
                                    {isBusy ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                                    ) : (
                                      <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                                    )}
                                    <span>通过</span>
                                  </button>
                                )}

                                {(item.status === 'approved' || item.status === 'pending') && (
                                  <button
                                    type="button"
                                    data-action="hide"
                                    data-wish-id={item.id}
                                    aria-label={`隐藏留言 ${wishLabel}`}
                                    disabled={isBusy}
                                    onClick={() => {
                                      void handleHide(item);
                                    }}
                                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#D9BE89] bg-[#FDF6E7] px-4 text-[12.5px] font-medium text-[#7D5513] transition-colors hover:bg-[#F9ECD0] disabled:opacity-55 ${
                                      item.status === 'approved' ? 'flex-1' : 'shrink-0'
                                    }`}
                                  >
                                    {isBusy ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                                    ) : (
                                      <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                                    )}
                                    <span>隐藏</span>
                                  </button>
                                )}
                              </>
                            )}

                            {item.client_ip &&
                              (item.is_ip_banned ||
                              bannedIps.some((entry) => entry.ip === item.client_ip) ? (
                                <button
                                  type="button"
                                  data-action="ip-banned"
                                  data-wish-id={item.id}
                                  disabled
                                  className="inline-flex min-h-[44px] shrink-0 cursor-default items-center justify-center gap-1 rounded-full border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 text-[12px] font-medium text-[#9E4553]"
                                >
                                  <ShieldBan className="h-3.5 w-3.5" strokeWidth={1.5} />
                                  <span>已封禁</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  data-action="ban-ip"
                                  data-wish-id={item.id}
                                  aria-label={`封禁留言 ${wishLabel} 的 IP ${item.client_ip}`}
                                  disabled={isBusy}
                                  onClick={() => {
                                    setBanModalError(null);
                                    setConfirmDeleteId(null);
                                    setBanTargetWish(item);
                                  }}
                                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-full border border-[#E8B2BA] bg-[#FFF8F9] px-3.5 text-[12px] font-medium text-[#9E4553] transition-colors hover:bg-[#FDF1F3] disabled:opacity-55"
                                >
                                  <ShieldBan className="h-3.5 w-3.5" strokeWidth={1.5} />
                                  <span>封禁 IP</span>
                                </button>
                              ))}

                            <button
                              type="button"
                              data-action="delete"
                              data-wish-id={item.id}
                              aria-label={`删除留言 ${wishLabel}`}
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#E8B2BA]/90 bg-white px-4 text-[12px] font-medium text-[#A64857] transition-colors hover:bg-[#FDF1F3] disabled:opacity-55"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>删除</span>
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {hasMore && !loadingList && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => {
                    void loadWishes(activeTab, page + 1, true);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#147FA8]/25 bg-white px-7 text-[12.5px] font-medium text-[#0F2638] disabled:opacity-55"
                >
                  {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />}
                  <span>加载更多</span>
                </button>
              </div>
            )}
          </>
        )}

        <div className="mt-8 text-center">
          <a
            href="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[12px] text-[#6A8E9E] transition-colors hover:text-[#147FA8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>返回应援站首页</span>
          </a>
        </div>
      </main>

      <AdminBlockedWordsModal
        open={wordBankOpen}
        words={settings.blocked_words}
        loading={loadingSettings}
        saving={savingSettings}
        error={settingsError}
        onClearError={clearSettingsError}
        onClose={handleCloseWordBank}
        onAddWords={handleAddWords}
        onEditWord={handleEditWord}
        onRemoveWord={handleRemoveWord}
      />

      <AdminBannedIpsModal
        open={bannedIpsModalOpen}
        items={bannedIps}
        loading={loadingBannedIps && !bannedIpsLoaded}
        submitting={banSubmitting}
        unbanningIp={unbanningIp}
        error={bannedIpsError}
        onClearError={clearBannedIpsError}
        onClose={handleCloseBannedIpsModal}
        onBanManualIp={handleBanManualIp}
        onUnbanIp={handleUnbanIp}
      />

      <AdminBanConfirmModal
        wish={banTargetWish}
        hiddenReady={hiddenReady}
        submitting={banSubmitting}
        error={banModalError}
        onClearError={clearBanModalError}
        onClose={handleCloseBanConfirmModal}
        onConfirm={handleBanFromWish}
      />
    </div>
  );
}
