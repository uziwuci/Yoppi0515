import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { EyeOff, Loader2, ShieldBan, Trash2, X } from 'lucide-react';
import type { AdminBanWishAction, AdminWishItem } from '../types';
import { resolveWishAuthor } from '../data/i18n';
import { formatWishNumber } from '../utils/time';

interface AdminBanConfirmModalProps {
  wish: AdminWishItem | null;
  hiddenReady: boolean;
  submitting: boolean;
  error: string | null;
  onClearError: () => void;
  onClose: () => void;
  onConfirm: (params: {
    ip: string;
    reason: string;
    wishId: number;
    wishAction: AdminBanWishAction;
  }) => Promise<void>;
}

export function AdminBanConfirmModal({
  wish,
  hiddenReady,
  submitting,
  error,
  onClearError,
  onClose,
  onConfirm,
}: AdminBanConfirmModalProps) {
  const [reason, setReason] = useState('');
  const [alsoHandleWish, setAlsoHandleWish] = useState(true);
  const [selectedAction, setSelectedAction] = useState<'hide' | 'delete'>(
    hiddenReady ? 'hide' : 'delete',
  );

  useEffect(() => {
    if (!wish) {
      setReason('');
      setAlsoHandleWish(true);
      return;
    }
    setSelectedAction(hiddenReady && wish.status !== 'hidden' ? 'hide' : 'delete');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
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
  }, [wish, hiddenReady, submitting, onClose]);

  if (!wish || !wish.client_ip || typeof document === 'undefined') return null;

  const targetIp = wish.client_ip;
  const wishLabel =
    wish.status === 'approved' &&
    typeof wish.display_no === 'number' &&
    wish.display_no > 0
      ? `NO.${formatWishNumber(wish.display_no)}`
      : `#${wish.id}`;
  const canHide = hiddenReady && wish.status !== 'hidden';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const effectiveAction: AdminBanWishAction = !alsoHandleWish
      ? 'none'
      : selectedAction === 'hide' && canHide
        ? 'hide'
        : 'delete';

    await onConfirm({
      ip: targetIp,
      reason: reason.trim(),
      wishId: wish.id,
      wishAction: effectiveAction,
    });
  };

  return createPortal(
    <div
      id="admin-ban-confirm-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-ban-confirm-title"
      className="font-system-prose fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!submitting) onClose();
        }}
        className="absolute inset-0 bg-[#091526]/55 backdrop-blur-sm"
      />

      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="animate-fade-up relative z-10 flex max-h-[90svh] w-full max-w-md flex-col overflow-hidden rounded-[10px] border border-[#E8B2BA] bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E8B2BA]/50 bg-[#FDF5F6] px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E8B2BA] bg-white text-[#B44658]">
              <ShieldBan className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <h2
              id="admin-ban-confirm-title"
              className="truncate text-[15.5px] font-medium text-[#7D2B38]"
            >
              确认永久封禁 IP
            </h2>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="关闭封禁确认"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E8B2BA]/70 bg-white text-[#7D2B38] transition-colors hover:bg-[#FDF1F3] disabled:opacity-50"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          {error && (
            <div
              role="alert"
              className="rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3 py-2 text-[12px] leading-relaxed text-[#9E4553]"
            >
              {error}
            </div>
          )}

          <div className="rounded-[8px] border border-[#147FA8]/18 bg-[#F9FCFD] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-[#6A8E9E]">目标 IP</span>
              <span className="font-mono text-[13px] font-semibold break-all text-[#B44658]">
                {targetIp}
              </span>
            </div>
            <div className="mt-2.5 border-t border-[#147FA8]/12 pt-2.5 text-[12px] text-[#28485C]">
              <p className="text-[11px] text-[#6A8E9E]">
                关联留言 {wishLabel} · {resolveWishAuthor(wish, 'zh')}
              </p>
              <p className="mt-1 line-clamp-3 whitespace-pre-line break-words leading-relaxed">
                {wish.message}
              </p>
            </div>
          </div>

          <p className="text-[11.5px] leading-relaxed text-[#6A8E9E]">
            封禁后该 IP 访问前台页面和公开接口将直接返回 HTTP 403，后台管理路径不受影响。
          </p>

          <div>
            <label
              htmlFor="admin-ban-reason-input"
              className="mb-1.5 block text-[12px] font-medium text-[#0F2638]"
            >
              封禁备注（选填）
            </label>
            <input
              id="admin-ban-reason-input"
              type="text"
              maxLength={200}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                onClearError();
              }}
              disabled={submitting}
              placeholder="例如：恶意刷屏 / 人身攻击"
              className="min-h-[42px] w-full rounded-[6px] border border-[#147FA8]/24 bg-[#F9FCFD] px-3 text-[13px] text-[#0F2638] placeholder:text-[#8CA3AE] focus:border-[#147FA8] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="rounded-[8px] border border-[#147FA8]/18 bg-[#F9FCFD] p-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-[#0F2638]">
              <input
                id="admin-ban-handle-wish-checkbox"
                type="checkbox"
                checked={alsoHandleWish}
                disabled={submitting}
                onChange={(e) => setAlsoHandleWish(e.target.checked)}
                className="h-4 w-4 rounded border-[#147FA8]/40 accent-[#B44658]"
              />
              <span>同时隐藏/删除该条留言</span>
            </label>

            {alsoHandleWish && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={submitting || !canHide}
                  onClick={() => setSelectedAction('hide')}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-[6px] border px-2.5 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                    selectedAction === 'hide' && canHide
                      ? 'border-[#D9BE89] bg-[#FDF6E7] text-[#7D5513]'
                      : 'border-[#147FA8]/18 bg-white text-[#48697B]'
                  }`}
                >
                  <EyeOff className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span>隐藏留言</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setSelectedAction('delete')}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-[6px] border px-2.5 text-[12px] font-medium transition-colors disabled:opacity-50 ${
                    selectedAction === 'delete' || !canHide
                      ? 'border-[#E8B2BA] bg-[#FDF1F3] text-[#B44658]'
                      : 'border-[#147FA8]/18 bg-white text-[#48697B]'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span>删除留言</span>
                </button>
              </div>
            )}

            {alsoHandleWish && !hiddenReady && (
              <p className="mt-2 text-[11px] text-[#7D5513]">
                尚未执行 is_hidden 迁移 SQL，仅支持同时彻底删除。
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#147FA8]/12 bg-[#F4FAFC]/70 px-4 py-3 sm:px-5">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#147FA8]/24 bg-white px-5 text-[12.5px] font-medium text-[#48697B] transition-colors hover:border-[#0F2638] hover:text-[#0F2638] disabled:opacity-50"
          >
            取消
          </button>
          <button
            id="admin-confirm-ban-ip-btn"
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#B44658] px-5 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-55"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
            ) : (
              <ShieldBan className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
            <span>确认永久封禁</span>
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
