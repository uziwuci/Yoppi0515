import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Plus, Search, ShieldBan, ShieldCheck, X } from 'lucide-react';
import type { BannedIpItem } from '../types';
import { formatJstDateTime } from '../utils/time';

interface AdminBannedIpsModalProps {
  open: boolean;
  items: BannedIpItem[];
  loading: boolean;
  submitting: boolean;
  unbanningIp: string | null;
  error: string | null;
  onClearError: () => void;
  onClose: () => void;
  onBanManualIp: (ip: string, reason: string) => Promise<boolean>;
  onUnbanIp: (ip: string) => Promise<void>;
}

export function AdminBannedIpsModal({
  open,
  items,
  loading,
  submitting,
  unbanningIp,
  error,
  onClearError,
  onClose,
  onBanManualIp,
  onUnbanIp,
}: AdminBannedIpsModalProps) {
  const [ipInput, setIpInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setIpInput('');
      setReasonInput('');
      setFilterQuery('');
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const trimmedFilter = filterQuery.trim().toLowerCase();
  const visibleItems = trimmedFilter
    ? items.filter(
        (item) =>
          item.ip.toLowerCase().includes(trimmedFilter) ||
          item.reason.toLowerCase().includes(trimmedFilter),
      )
    : items;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || !ipInput.trim()) return;
    const ok = await onBanManualIp(ipInput.trim(), reasonInput.trim());
    if (ok) {
      setIpInput('');
      setReasonInput('');
    }
  };

  return createPortal(
    <div
      id="admin-banned-ips-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-banned-ips-title"
      className="font-system-prose fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#091526]/55 backdrop-blur-sm"
      />

      <div className="animate-fade-up relative z-10 flex max-h-[88svh] w-full max-w-lg flex-col overflow-hidden rounded-[10px] border border-[#147FA8]/20 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#147FA8]/14 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E8B2BA] bg-[#FDF1F3] text-[#B44658]">
              <ShieldBan className="h-3.5 w-3.5" strokeWidth={1.6} />
            </span>
            <h2
              id="admin-banned-ips-title"
              className="truncate text-[16px] font-medium tracking-[0.03em] text-[#0F2638]"
            >
              IP 黑名单管理
            </h2>
            <span className="font-editorial-num shrink-0 rounded-full border border-[#E8B2BA]/80 bg-[#FDF1F3] px-2.5 py-0.5 text-[11px] text-[#9E4553]">
              共 {items.length} 个
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭 IP 黑名单"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#147FA8]/20 text-[#48697B] transition-colors hover:border-[#0F2638] hover:text-[#0F2638]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {error && (
            <div
              role="alert"
              className="mb-3 rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#9E4553]"
            >
              {error}
            </div>
          )}

          {/* Manual permanent ban form */}
          <form
            onSubmit={(e) => {
              void handleSubmit(e);
            }}
            className="rounded-[8px] border border-[#147FA8]/18 bg-[#F9FCFD] p-3.5"
          >
            <p className="mb-2.5 text-[12px] font-medium text-[#0F2638]">手动永久封禁 IP</p>
            <div className="space-y-2">
              <input
                id="admin-manual-ban-ip-input"
                type="text"
                inputMode="text"
                value={ipInput}
                onChange={(e) => {
                  setIpInput(e.target.value);
                  onClearError();
                }}
                disabled={submitting}
                placeholder="输入 IPv4 或 IPv6 地址，如 203.0.113.10"
                className="min-h-[42px] w-full rounded-[6px] border border-[#147FA8]/24 bg-white px-3 text-[13.5px] text-[#0F2638] placeholder:text-[#8CA3AE] focus:border-[#147FA8] focus:outline-none disabled:opacity-60"
              />
              <div className="flex gap-2">
                <input
                  id="admin-manual-ban-reason-input"
                  type="text"
                  maxLength={200}
                  value={reasonInput}
                  onChange={(e) => {
                    setReasonInput(e.target.value);
                    onClearError();
                  }}
                  disabled={submitting}
                  placeholder="封禁备注（选填）"
                  className="min-h-[42px] min-w-0 flex-1 rounded-[6px] border border-[#147FA8]/24 bg-white px-3 text-[13px] text-[#0F2638] placeholder:text-[#8CA3AE] focus:border-[#147FA8] focus:outline-none disabled:opacity-60"
                />
                <button
                  id="admin-manual-ban-submit-btn"
                  type="submit"
                  disabled={submitting || !ipInput.trim()}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-[6px] bg-[#B44658] px-4 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                  ) : (
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  )}
                  <span>永久封禁</span>
                </button>
              </div>
            </div>
          </form>

          {items.length > 6 && (
            <div className="relative mt-3.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8CA3AE]"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="筛选 IP 或备注..."
                aria-label="筛选被封 IP"
                className="min-h-[40px] w-full rounded-[6px] border border-[#147FA8]/18 bg-[#F9FCFD] pr-3 pl-9 text-[12.5px] text-[#0F2638] placeholder:text-[#8CA3AE] focus:border-[#147FA8] focus:outline-none"
              />
            </div>
          )}

          {/* Banned IP list */}
          <div className="mt-4">
            {loading && items.length === 0 ? (
              <div className="flex min-h-[120px] items-center justify-center gap-2 text-[12.5px] text-[#6A8E9E]">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                <span>正在加载黑名单</span>
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-[#147FA8]/22 bg-[#F9FCFD] px-4 py-8 text-center text-[12.5px] text-[#6A8E9E]">
                当前没有被封禁的 IP
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-[#147FA8]/22 bg-[#F9FCFD] px-4 py-6 text-center text-[12.5px] text-[#6A8E9E]">
                未找到匹配记录
              </div>
            ) : (
              <ul className="divide-y divide-[#147FA8]/12 rounded-[8px] border border-[#147FA8]/18 bg-[#F9FCFD]/60">
                {visibleItems.map((entry) => {
                  const busy = unbanningIp === entry.ip;
                  return (
                    <li
                      key={entry.ip}
                      data-banned-ip={entry.ip}
                      className="flex flex-col gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[13px] font-medium break-all text-[#0F2638]">
                          {entry.ip}
                        </p>
                        <p className="mt-0.5 text-[11.5px] break-words text-[#48697B]">
                          {entry.reason ? entry.reason : '无备注'}
                        </p>
                        <p className="font-editorial-num mt-0.5 text-[10.5px] text-[#7B9AA8]">
                          封禁于 {formatJstDateTime(entry.created_at)}
                        </p>
                      </div>

                      <button
                        type="button"
                        data-action="unban-ip"
                        data-ip={entry.ip}
                        disabled={busy}
                        onClick={() => {
                          void onUnbanIp(entry.ip);
                        }}
                        className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#147FA8]/28 bg-white px-3.5 text-[12px] font-medium text-[#147FA8] transition-colors hover:border-[#147FA8] hover:bg-[#EAF6FB] disabled:opacity-50"
                      >
                        {busy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                        ) : (
                          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                        <span>解除封禁</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#147FA8]/14 bg-[#F4FAFC]/70 px-4 py-3 sm:px-6">
          <span className="text-[11px] leading-snug text-[#6A8E9E]">
            后台页面与管理接口自动豁免拦截，避免误封自锁。
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-full border border-[#147FA8]/25 bg-white px-5 text-[12px] font-medium text-[#0F2638] transition-colors hover:border-[#147FA8] hover:text-[#147FA8]"
          >
            返回
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
