import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Lock,
  LogOut,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { AdminCounts, AdminWishItem, WishStatus } from '../types';
import {
  AdminApiError,
  adminLogin,
  adminLogout,
  approveAdminWish,
  deleteAdminWish,
  fetchAdminWishes,
} from '../utils/api';
import { formatShortDate, formatWishNumber } from '../utils/time';

const STATUS_TABS: Array<{ key: WishStatus; label: string }> = [
  { key: 'pending', label: '待审核' },
  { key: 'approved', label: '已公开' },
  { key: 'blocked', label: '已拦截' },
];

const SKIN_LABELS: Record<AdminWishItem['skin'], string> = {
  fluctus: 'Fluctus',
  valigia: 'la valigia',
  page: 'Page',
  live: 'Live',
};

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

  const [activeStatus, setActiveStatus] = useState<WishStatus>('pending');
  const [wishes, setWishes] = useState<AdminWishItem[]>([]);
  const [counts, setCounts] = useState<AdminCounts>({
    pending: 0,
    approved: 0,
    blocked: 0,
  });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [moderationRequired, setModerationRequired] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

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
        setPage(res.page);
        setHasMore(res.has_more);
        setModerationRequired(res.moderation_required);
        setWishes((prev) => (append ? [...prev, ...res.wishes] : res.wishes));
      } catch (err) {
        if (err instanceof AdminApiError && err.code === 'UNAUTHORIZED') {
          setAuthed(false);
          setWishes([]);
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
        setPage(res.page);
        setHasMore(res.has_more);
        setModerationRequired(res.moderation_required);
        setWishes(res.wishes);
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
      setActiveStatus('pending');
      await loadWishes('pending', 1, false);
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
    setAuthError(null);
  };

  const handleSelectStatus = (nextStatus: WishStatus) => {
    setActiveStatus(nextStatus);
    setConfirmDeleteId(null);
    void loadWishes(nextStatus, 1, false);
  };

  const handleApprove = async (item: AdminWishItem) => {
    if (busyId !== null) return;
    setBusyId(item.id);
    setListError(null);
    try {
      await approveAdminWish(item.id);
      setWishes((prev) => prev.filter((w) => w.id !== item.id));
      setCounts((prev) => ({
        ...prev,
        [item.status]: Math.max(0, prev[item.status] - 1),
        approved: item.status === 'approved' ? prev.approved : prev.approved + 1,
      }));
      flashNotice(`已通过 NO.${formatWishNumber(item.wish_number)}`);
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

  const handleDelete = async (item: AdminWishItem) => {
    if (busyId !== null) return;
    setBusyId(item.id);
    setListError(null);
    try {
      await deleteAdminWish(item.id);
      setWishes((prev) => prev.filter((w) => w.id !== item.id));
      setCounts((prev) => ({
        ...prev,
        [item.status]: Math.max(0, prev[item.status] - 1),
      }));
      setConfirmDeleteId(null);
      flashNotice(`已彻底删除 NO.${formatWishNumber(item.wish_number)}`);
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

          <form onSubmit={(e) => { void handleLogin(e); }} className="space-y-4">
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

  return (
    <div className="min-h-[100svh] bg-[#F4FAFC] pb-16 text-[#0F2638]">
      {/* Sticky compact mobile header */}
      <header className="sticky top-0 z-30 border-b border-[#147FA8]/16 bg-[#F4FAFC]/96">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-editorial-meta text-[11px] font-medium tracking-[0.16em] text-[#0F2638] whitespace-nowrap">
              05.15 / ADMIN
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-[0.04em] whitespace-nowrap ${
                moderationRequired
                  ? 'border-[#147FA8]/30 bg-[#E6F4FA] text-[#147FA8]'
                  : 'border-[#C8B9DF] bg-[#F4F0FA] text-[#5D4C7C]'
              }`}
            >
              {moderationRequired ? '先审后发' : '直接公开'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                void loadWishes(activeStatus, 1, false);
              }}
              aria-label="刷新列表"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#147FA8]/20 bg-white text-[#48697B] transition-colors hover:border-[#147FA8] hover:text-[#147FA8]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`}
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
        {/* Status Filter Tabs */}
        <div
          role="tablist"
          aria-label="审核状态筛选"
          className="mb-4 grid grid-cols-3 gap-2"
        >
          {STATUS_TABS.map((tab) => {
            const active = activeStatus === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectStatus(tab.key)}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[8px] border px-2 text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'border-[#147FA8] bg-[#0F2638] text-white'
                    : 'border-[#147FA8]/18 bg-white text-[#48697B] hover:border-[#147FA8]/50'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-editorial-num rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                    active ? 'bg-white/18 text-white' : 'bg-[#EEF7FA] text-[#48697B]'
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        {notice && (
          <div
            role="status"
            className="mb-3 rounded-[6px] border border-[#7CC8E8]/50 bg-[#EAF6FB] px-3.5 py-2 text-[12px] text-[#0F2638]"
          >
            {notice}
          </div>
        )}

        {listError && (
          <div
            role="alert"
            className="mb-3 rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 py-2.5 text-[12px] text-[#9E4553]"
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
              return (
                <article
                  key={item.id}
                  className="rounded-[8px] border border-[#147FA8]/18 bg-white p-4 shadow-[0_6px_18px_-14px_rgba(15,38,56,0.2)]"
                >
                  {/* Top metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#147FA8]/10 pb-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-editorial-num text-[12px] font-medium text-[#147FA8]">
                        NO.{formatWishNumber(item.wish_number)}
                      </span>
                      <span className="font-editorial-meta rounded-full border border-[#147FA8]/18 bg-[#F4FAFC] px-2 py-0.5 text-[10px] text-[#48697B]">
                        {SKIN_LABELS[item.skin]}
                      </span>
                      {item.is_capsule && (
                        <span className="rounded-full border border-[#C8B9DF] bg-[#F4F0FA] px-2 py-0.5 text-[10px] text-[#5D4C7C]">
                          时间胶囊
                        </span>
                      )}
                    </div>
                    <span className="font-editorial-num text-[11px] text-[#7B9AA8]">
                      {formatShortDate(item.created_at)}
                    </span>
                  </div>

                  {/* Body */}
                  <p className="mt-3 text-[13px] font-medium text-[#0F2638]">
                    {item.nickname}
                  </p>
                  <p className="mt-1.5 whitespace-pre-line break-words text-[13.5px] leading-[1.8] text-[#28485C]">
                    {item.message}
                  </p>

                  {/* Actions */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#147FA8]/10 pt-3">
                    {activeStatus !== 'approved' && (
                      <button
                        type="button"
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

                    {confirmingDelete ? (
                      <div className="flex flex-1 items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            void handleDelete(item);
                          }}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-full bg-[#B44658] px-4 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-55"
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
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#147FA8]/20 bg-white px-4 text-[12px] text-[#48697B]"
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(item.id)}
                        className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E8B2BA] bg-[#FDF1F3] px-4 text-[12.5px] font-medium text-[#9E4553] transition-colors hover:bg-[#FCE4E8] disabled:opacity-55 ${
                          activeStatus === 'approved' ? 'flex-1' : ''
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>彻底删除</span>
                      </button>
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
                void loadWishes(activeStatus, page + 1, true);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#147FA8]/25 bg-white px-7 text-[12.5px] font-medium text-[#0F2638] disabled:opacity-55"
            >
              {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />}
              <span>加载更多</span>
            </button>
          </div>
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
    </div>
  );
}
