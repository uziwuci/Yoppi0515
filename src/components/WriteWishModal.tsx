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
        className="relative flex h-[54px] w-[42px] shrink-0 flex-col justify-between overflow-hidden rounded-[3px] border border-[#C8D4DE] bg-[#F7FAFC] p-[5px]"
      >
        <span className="pointer-events-none absolute inset-[2.5px] rounded-[1.5px] border border-[#9E90BA]/45" />
        <span className="relative flex items-center justify-between border-b border-dashed border-[#3D6E8F]/35 pb-1">
          <span className="h-[1.5px] w-3.5 rounded-full bg-[#3D6E8F]/60" />
          <span className="h-[1.5px] w-2 rounded-full bg-[#9E90BA]/65" />
        </span>
        <span className="relative flex flex-col gap-[2.5px]">
          <span className="h-[1.5px] w-5 rounded-full bg-[#3D6E8F]/40" />
          <span className="h-[1.5px] w-3.5 rounded-full bg-[#9E90BA]/45" />
        </span>
        {/* Mini circular postmark ring dot */}
        <svg
          viewBox="0 0 20 20"
          className="pointer-events-none absolute right-[3px] bottom-[7px] h-[13px] w-[13px]"
          fill="none"
        >
          <circle cx="10" cy="10" r="7.5" stroke="#3D6E8F" strokeOpacity="0.65" strokeWidth="1" />
          <circle cx="10" cy="10" r="4.6" stroke="#9E90BA" strokeOpacity="0.7" strokeWidth="0.7" strokeDasharray="1.6 1.3" />
          <circle cx="10" cy="10" r="1.4" fill="#9E90BA" fillOpacity="0.85" />
        </svg>
        <span className="relative h-[1px] w-full border-t border-dashed border-[#3D6E8F]/30" />
      </span>
    );
  }

  if (skin === 'page') {
    return (
      <span
        aria-hidden="true"
        className="relative flex h-[54px] w-[42px] shrink-0 flex-col justify-between overflow-hidden rounded-[3px] border border-[#C6D8E4] bg-[#F6FAFD] py-[5px] pr-[5px] pl-[9px]"
      >
        <span className="pointer-events-none absolute inset-y-0 left-0 w-[6px] bg-[#E3F0F7]" />
        <span className="pointer-events-none absolute inset-y-0 left-[6px] w-px bg-[#0E78A3]/25" />
        <span className="relative flex justify-end">
          <span className="h-[1.5px] w-3 rounded-full bg-[#0E78A3]/55" />
        </span>
        <span className="relative flex flex-col gap-[5px]">
          <span className="h-px w-full bg-[#0B253A]/18" />
          <span className="h-px w-full bg-[#0B253A]/18" />
          <span className="h-px w-full bg-[#0B253A]/18" />
          <span className="h-px w-full bg-[#0B253A]/18" />
        </span>
        <span className="relative h-[1px] w-4 rounded-full bg-[#0E78A3]/35" />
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
        className="absolute inset-0 bg-[#06111F]/62 backdrop-blur-[3px]"
      />

      <div className="animate-fade-up relative z-10 flex max-h-[90svh] w-full max-w-xl flex-col overflow-hidden rounded-[12px] border border-[var(--border-ticket)] bg-[var(--surface-card-solid)] shadow-[0_20px_48px_-24px_rgba(6,17,31,0.5)]">
        <div aria-hidden="true" className="bp-airmail-stripe w-full shrink-0" />

        <div className="subtle-scroll min-h-0 flex-1 overflow-y-auto p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="font-editorial-meta text-[9.5px] font-medium tracking-[0.24em] text-[var(--accent-primary)] uppercase">
                FLIGHT YP-0515 · AIR MAIL DISPATCH
              </p>
              <h3
                id="write-wish-title"
                className="font-editorial-serif mt-1 text-[20px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[22px]"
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
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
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
                    className={`inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium tracking-[0.03em] transition-colors ${
                      isAnonymous
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-sky-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-chip)] text-[var(--ink-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-block h-1.5 w-1.5 rounded-full transition-colors ${
                        isAnonymous ? 'bg-[var(--accent-primary)]' : 'bg-[var(--ink-muted)] opacity-55'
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
                className="min-h-[44px] w-full rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-input)] px-3.5 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-55"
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
                    className="min-h-[34px] rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] px-3 text-[11.5px] tracking-[0.03em] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--accent-sky-soft)] hover:text-[var(--ink-primary)]"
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
                    msgCount > 200
                      ? 'text-[#A33648] [[data-theme=valigia]_&]:text-[#F7BAC4]'
                      : 'text-[var(--ink-muted)]'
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
                className="w-full resize-none rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-input)] px-3.5 py-3 text-[14px] leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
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
                      onClick={() => setSkin(opt)}
                      className={`flex min-h-[54px] items-center gap-3 rounded-[6px] border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-sky-soft)] ring-1 ring-[var(--accent-primary)]/25'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-chip)] hover:border-[var(--border-accent)]'
                      }`}
                    >
                      <SkinMiniThumbnail skin={opt} />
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
            <div className="flex items-start justify-between gap-4 rounded-[8px] border border-dashed border-[var(--border-accent)] bg-[var(--surface-soft)] p-4">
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
                    : 'border-[var(--border-accent)] bg-[var(--border-hairline)]'
                } disabled:opacity-45`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    isCapsule && !pastBirthday
                      ? 'translate-x-[22px] bg-[var(--btn-primary-ink)]'
                      : 'translate-x-1 bg-[var(--ink-secondary)]'
                  }`}
                />
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#9E3A4A] [[data-theme=valigia]_&]:border-[#E8A0AC]/45 [[data-theme=valigia]_&]:bg-[#E8A0AC]/14 [[data-theme=valigia]_&]:text-[#FBE0E4]"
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
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card-solid)] px-6 text-[12px] font-medium tracking-[0.08em] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--ink-primary)]"
              >
                {t.cancelBtn}
              </button>

              <button
                id="submit-wish-btn"
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-7 text-[12px] font-medium tracking-[0.1em] text-[var(--btn-primary-ink)] transition-colors hover:bg-[var(--btn-primary-hover)] disabled:opacity-60"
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
    </div>
  );
}
