import { Bell } from 'lucide-react';

interface ToastNoticeProps {
  message: string | null;
  topOffset: boolean;
}

export function ToastNotice({ message, topOffset }: ToastNoticeProps) {
  if (!message) return null;

  return (
    <div
      id="top-toast-notice"
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 z-[70] flex justify-center px-4 ${
        topOffset ? 'top-[116px]' : 'top-20'
      }`}
    >
      <div className="animate-toast-enter flex max-w-md items-center justify-center gap-2 rounded-full border border-[#A5DCF2]/40 bg-[#0C223B]/95 px-5 py-2.5 text-center text-[12px] font-medium tracking-[0.08em] text-[#EDF7FC] shadow-lg sm:text-[13px]">
        <Bell className="h-3.5 w-3.5 shrink-0 text-[#7CC8E8]" strokeWidth={1.5} />
        <span>{message}</span>
      </div>
    </div>
  );
}
