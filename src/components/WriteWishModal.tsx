import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Lock, Send, X, Loader2 } from 'lucide-react';
import type { Lang, WishItem, WishSkin } from '../types';
import { COPY, QUICK_STAMPS, SKIN_META } from '../data/i18n';
import { BIRTHDAY_UTC_MS } from '../utils/time';

interface WriteWishModalProps {
  open: boolean;
  lang: Lang;
  defaultSkin: WishSkin;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    nickname: string;
    is_anonymous: boolean;
    message: string;
    skin: WishSkin;
    is_capsule: boolean;
  }) => Promise<{ ok: true; wish: WishItem } | { ok: false; error?: string }>;
}

const SKIN_OPTIONS: WishSkin[] = ['fluctus', 'valigia', 'page', 'live'];

function SkinMiniThumbnail({ skin }: { skin: WishSkin }) {
  if (skin === 'fluctus') {
    return (
      <span
        aria-hidden="true"
        className="relative flex h-[54px] w-[42px] shrink-0 flex-col justify-between overflow-hidden rounded-[3px] border border-[#E8C5CB] bg-gradient-to-br from-[#EAF8FD] via-white to-[#FDF3F5] p-[5px]"
      >
        <span className="pointer-events-none absolute inset-[2.5px] rounded-[1.5px] border border-[#F6D5D8]" />
        <span className="relative flex items-center justify-between">
          <span className="h-[1.5px] w-3 rounded-full bg-[#7CC8E8]/80" />
          <span className="h-[2.5px] w-[2.5px] rounded-full border border-[#D99BA5]" />
        </span>
        <span className="relative flex flex-col gap-[3px] py-1">
          <span className="mx-auto h-[1.5px] w-5 rounded-full bg-[#147FA8]/35" />
          <span className="mx-auto h-[1.5px] w-4 rounded-full bg-[#F0BFC7]/80" />
        </span>
        <span className="relative h-[1px] w-full bg-[#F2CFD4]" />
      </span>
    );
  }

  if (skin === 'valigia') {
    return (
      <span
        aria-hidden="true"
        className="relative flex h-[54px] w-[42px] shrink-0 flex-col justify-between overflow-hidden rounded-[3px] border border-[#DDD3BE] bg-[#FCF9F1] p-[5px]"
      >
        {/* Mini lavender tape */}
        <span className="washi-tape-serrated pointer-events-none absolute -top-[2px] left-[5px] h-[6px] w-[18px] -rotate-[4deg]" />
        <span className="relative mt-1 border-b border-dashed border-[#CEC2AC] pb-1">
          <span className="block h-[1.5px] w-4 rounded-full bg-[#8D8475]/55" />
        </span>
        <span className="relative flex flex-col gap-[2.5px]">
          <span className="h-[1.5px] w-5 rounded-full bg-[#5D5952]/35" />
          <span className="h-[1.5px] w-3.5 rounded-full bg-[#5D5952]/25" />
        </span>
        {/* Mini circular postmark */}
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-[2px] bottom-[8px] h-[15px] w-[15px] -rotate-12 text-[#5D6E7D]/45"
          fill="none"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="0.7" strokeDasharray="1.8 1.4" />
        </svg>
        <span className="relative h-[1px] w-full border-t border-dashed border-[#CEC2AC]" />
      </span>
    );
  }

  if (skin === 'page') {
    return (
      <span
        aria-hidden="true"
        className="relative flex h-[54px] w-[42px] shrink-0 flex-col justify-between overflow-hidden rounded-[3px] border border-[#DDD5C4] bg-[#FAF8F1] py-[5px] pr-[5px] pl-[9px]"
      >
        <span className="bunko-spine-shadow pointer-events-none absolute inset-y-0 left-0 w-[8px]" />
        <span className="pointer-events-none absolute inset-y-0 left-[5px] w-px bg-[#A99E8B]/40" />
        <span className="relative flex justify-end">
          <span className="h-[1.5px] w-3 rounded-full bg-[#3D6E8F]/55" />
        </span>
        <span className="relative flex flex-col gap-[5px]">
          <span className="h-px w-full bg-[#48667A]/22" />
          <span className="h-px w-full bg-[#48667A]/22" />
          <span className="h-px w-full bg-[#48667A]/22" />
          <span className="h-px w-full bg-[#48667A]/22" />
        </span>
        <span className="relative h-[1px] w-4 rounded-full bg-[#8C9194]/35" />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="relative flex h-[54px] w-[42px] shrink-0 flex-col justify-between overflow-hidden rounded-[3px] border border-[#7CC8E8]/40 bg-gradient-to-br from-[#081527] via-[#0D213B] to-[#0B1B31] p-[4px]"
    >
      <span className="pointer-events-none absolute inset-[2px] rounded-[1.5px] border border-[#9CCBE2]/30" />
      <span className="relative flex items-center justify-between pt-[1px]">
        <span className="h-[1.5px] w-3 rounded-full bg-[#7CC8E8]/60" />
        <span className="h-[1.5px] w-2 rounded-full bg-[#E9D5A1]/70" />
      </span>
      <span className="relative flex items-center justify-between gap-1">
        <span className="flex flex-col gap-[2.5px]">
          <span className="h-[1.5px] w-4 rounded-full bg-[#DCEEF9]/65" />
          <span className="h-[1.5px] w-3 rounded-full bg-[#7CC8E8]/40" />
        </span>
        {/* Mini vertical barcode */}
        <span className="flex flex-col gap-[1.5px] opacity-60">
          <span className="h-[1px] w-[4px] bg-[#8ECEEC]" />
          <span className="h-[1.5px] w-[4px] bg-[#8ECEEC]" />
          <span className="h-[1px] w-[4px] bg-[#8ECEEC]" />
          <span className="h-[1.5px] w-[4px] bg-[#8ECEEC]" />
          <span className="h-[1px] w-[4px] bg-[#8ECEEC]" />
        </span>
      </span>
      {/* Mini tear line & stub cutouts */}
      <span className="relative mb-[4px] border-t border-dashed border-[#7CC8E8]/45 pt-[3px]">
        <span className="block h-[1.5px] w-3.5 rounded-full bg-[#DCEEF9]/50" />
      </span>
      <span className="pointer-events-none absolute bottom-[11px] -left-[3.5px] h-[7px] w-[7px] rounded-full border border-[#7CC8E8]/40 bg-[var(--surface-card-solid)]" />
      <span className="pointer-events-none absolute right-[-3.5px] bottom-[11px] h-[7px] w-[7px] rounded-full border border-[#7CC8E8]/40 bg-[var(--surface-card-solid)]" />
    </span>
  );
}

export function WriteWishModal({
  open,
  lang,
  defaultSkin,
  submitting,
  onClose,
  onSubmit,
}: WriteWishModalProps) {
  const [nickname, setNickname] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState('');
  const [skin, setSkin] = useState<WishSkin>(defaultSkin);
  const [isCapsule, setIsCapsule] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const t = COPY[lang];
  const pastBirthday = Date.now() >= BIRTHDAY_UTC_MS;

  useEffect(() => {
    if (open) {
      setSkin(defaultSkin);
      setErrorMsg(null);
    }
  }, [open, defaultSkin]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const nickCount = Array.from(nickname.trim()).length;
  const msgCount = Array.from(message.trim()).length;

  const handleToggleAnonymous = () => {
    setErrorMsg(null);
    setIsAnonymous((prev) => {
      const next = !prev;
      if (next) setNickname('');
      return next;
    });
  };

  const handleInsertStamp = (stamp: string) => {
    setErrorMsg(null);
    setMessage((prev) => {
      const next = prev.trim().length === 0 ? stamp : `${prev.trimEnd()}\n${stamp}`;
      const chars = Array.from(next);
      return chars.length <= 200 ? next : chars.slice(0, 200).join('');
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanNick = nickname.trim();
    const cleanMsg = message.trim();
    const effectiveAnonymous = isAnonymous || cleanNick.length === 0;
    if (!effectiveAnonymous && Array.from(cleanNick).length > 20) {
      setErrorMsg(t.validationNickname);
      return;
    }
    if (Array.from(cleanMsg).length < 1 || Array.from(cleanMsg).length > 200) {
      setErrorMsg(t.validationMessage);
      return;
    }
    setErrorMsg(null);

    const result = await onSubmit({
      nickname: effectiveAnonymous ? '' : cleanNick,
      is_anonymous: effectiveAnonymous,
      message: cleanMsg,
      skin,
      is_capsule: pastBirthday ? false : isCapsule,
    });

    if (result.ok) {
      setNickname('');
      setIsAnonymous(false);
      setMessage('');
      setIsCapsule(false);
      setErrorMsg(null);
    } else {
      setErrorMsg(result.error ?? t.submitErrorToast);
    }
  };

  return (
    <div
      id="write-wish-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-wish-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#091526]/55 backdrop-blur-sm"
      />

      <div className="modal-3d-enter modal-3d-shell relative z-10 max-h-[92svh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-[12px] border border-[var(--acrylic-border)] p-5 ring-1 ring-[var(--border-hairline)] sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <h3
              id="write-wish-title"
              className="font-editorial-serif text-[20px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[22px]"
            >
              {t.writeModalTitle}
            </h3>
            <p className="mt-1 text-[12px] tracking-[0.04em] text-[var(--ink-muted)]">
              {t.writeModalSub}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card-solid)]/75 text-[var(--ink-secondary)] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Nickname (Optional + One-tap Anonymous Toggle) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[12px]">
              <label htmlFor="wish-nickname" className="font-medium tracking-[0.06em] text-[var(--ink-primary)]">
                {t.nicknameLabel}
              </label>
              <div className="flex items-center gap-2.5">
                {!isAnonymous && (
                  <span className="font-editorial-num text-[11px] text-[var(--ink-muted)]">
                    {nickCount}/20
                  </span>
                )}
                <button
                  id="wish-anonymous-toggle"
                  type="button"
                  role="switch"
                  aria-checked={isAnonymous}
                  onClick={handleToggleAnonymous}
                  className={`inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium tracking-[0.03em] shadow-[0_1px_0_rgba(255,255,255,0.85)_inset] transition-all active:translate-y-[1px] ${
                    isAnonymous
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-sky-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-hairline)] bg-white/60 text-[var(--ink-secondary)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-1.5 w-1.5 rounded-full transition-colors ${
                      isAnonymous ? 'bg-[var(--accent-primary)]' : 'bg-[var(--ink-muted)]/45'
                    }`}
                  />
                  <span>{t.anonymousToggleLabel}</span>
                </button>
              </div>
            </div>
            <input
              id="wish-nickname"
              type="text"
              disabled={isAnonymous}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setErrorMsg(null);
              }}
              maxLength={30}
              placeholder={isAnonymous ? t.anonymousPlaceholder : t.nicknamePlaceholder}
              className="recessed-slot-3d min-h-[44px] w-full rounded-[6px] border border-[var(--border-hairline)] px-3.5 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/18 focus:outline-none disabled:cursor-not-allowed disabled:opacity-55"
            />
          </div>

          {/* Japanese Quick Stamps */}
          <div>
            <p className="mb-2 text-[11px] font-medium tracking-[0.08em] text-[var(--ink-muted)]">
              {t.stampsLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_STAMPS.map((stamp) => (
                <button
                  key={stamp}
                  type="button"
                  onClick={() => handleInsertStamp(stamp)}
                  className="min-h-[34px] rounded-full border border-[var(--border-hairline)] bg-white/80 px-3 text-[11.5px] tracking-[0.03em] text-[var(--ink-secondary)] shadow-[0_1.5px_0_0_rgba(15,38,56,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] transition-all hover:border-[var(--accent-primary)] hover:bg-[var(--accent-sky-soft)] hover:text-[var(--ink-primary)] active:translate-y-[1px] active:shadow-none"
                >
                  {stamp}
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <label htmlFor="wish-message" className="font-medium tracking-[0.06em] text-[var(--ink-primary)]">
                {t.messageLabel}
              </label>
              <span
                className={`font-editorial-num text-[11px] ${
                  msgCount > 200 ? 'text-rose-600' : 'text-[var(--ink-muted)]'
                }`}
              >
                {msgCount}/200
              </span>
            </div>
            <textarea
              id="wish-message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setErrorMsg(null);
              }}
              placeholder={t.messagePlaceholder}
              className="recessed-slot-3d w-full resize-none rounded-[6px] border border-[var(--border-hairline)] px-3.5 py-3 text-[14px] leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/18 focus:outline-none"
            />
          </div>

          {/* Skin Selector */}
          <div>
            <p className="mb-2 text-[12px] font-medium tracking-[0.06em] text-[var(--ink-primary)]">
              {t.skinLabel}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SKIN_OPTIONS.map((opt) => {
                const active = skin === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSkin(opt)}
                    className={`flex min-h-[54px] items-center gap-3 rounded-[6px] border px-3 py-2 text-left transition-all duration-200 ${
                      active
                        ? '-translate-y-[1.5px] border-[var(--accent-primary)] bg-[var(--accent-sky-soft)]/75 shadow-[0_3px_0_0_var(--border-accent),0_10px_20px_-10px_var(--border-accent),inset_0_1px_0_rgba(255,255,255,0.92)] ring-1 ring-[var(--accent-primary)]/25 active:translate-y-[1px] active:shadow-[0_1px_0_0_var(--border-accent)]'
                        : 'border-[var(--border-hairline)] bg-white/55 shadow-[0_2px_0_0_var(--card-3d-edge),inset_0_1px_0_rgba(255,255,255,0.86)] hover:-translate-y-[1px] hover:border-[var(--border-accent)] hover:bg-white/85 hover:shadow-[0_3px_0_0_var(--card-3d-edge),0_8px_16px_-10px_var(--border-accent)] active:translate-y-[1px] active:shadow-[0_1px_0_0_var(--card-3d-edge)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-flex shrink-0 rounded-[3px] transition-transform duration-200 ${
                        active
                          ? '-translate-y-[1px] -rotate-[1.5deg] shadow-[0_4px_10px_-3px_rgba(15,38,56,0.28)]'
                          : 'shadow-[0_1px_3px_rgba(15,38,56,0.12)]'
                      }`}
                    >
                      <SkinMiniThumbnail skin={opt} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[12px] font-medium text-[var(--ink-primary)]">
                        {SKIN_META[opt].label[lang]}
                      </span>
                      <span className="block truncate text-[10.5px] text-[var(--ink-muted)]">
                        {SKIN_META[opt].caption[lang]}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Capsule Switch */}
          <div className="flex items-start justify-between gap-4 rounded-[6px] border border-dashed border-[var(--border-accent)] bg-[var(--surface-soft)]/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
            <div className="flex items-start gap-2.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" strokeWidth={1.5} />
              <div>
                <p className="text-[12.5px] font-medium tracking-[0.04em] text-[var(--ink-primary)]">
                  {t.capsuleToggleTitle}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                  {pastBirthday ? t.capsuleDisabledAfterBirthday : t.capsuleToggleDesc}
                </p>
              </div>
            </div>

            <button
              id="capsule-toggle-switch"
              type="button"
              role="switch"
              disabled={pastBirthday}
              aria-checked={isCapsule && !pastBirthday}
              onClick={() => setIsCapsule((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                isCapsule && !pastBirthday
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]'
                  : 'border-[var(--border-hairline)] bg-black/10'
              } disabled:opacity-45`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  isCapsule && !pastBirthday ? 'translate-x-5.5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#9E4553]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Footer Submit Row */}
          <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="extruded-btn-3d inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card-solid)]/90 px-6 text-[12px] font-medium tracking-[0.08em] text-[var(--ink-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--ink-primary)]"
            >
              {t.cancelBtn}
            </button>

            <button
              id="submit-wish-btn"
              type="submit"
              disabled={submitting}
              className="extruded-btn-3d inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/15 bg-[var(--ink-primary)] px-7 text-[12px] font-medium tracking-[0.1em] text-white [--btn-3d-edge:rgba(8,20,32,0.58)] [--btn-3d-highlight:rgba(255,255,255,0.26)] hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
              ) : (
                <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
              <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
