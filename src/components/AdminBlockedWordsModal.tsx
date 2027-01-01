import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Check, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

interface AdminBlockedWordsModalProps {
  open: boolean;
  words: string[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  onClearError: () => void;
  onClose: () => void;
  onAddWords: (rawInput: string) => Promise<boolean>;
  onEditWord: (oldWord: string, nextWord: string) => Promise<boolean>;
  onRemoveWord: (targetWord: string) => void;
}

export function AdminBlockedWordsModal({
  open,
  words,
  loading,
  saving,
  error,
  onClearError,
  onClose,
  onAddWords,
  onEditWord,
  onRemoveWord,
}: AdminBlockedWordsModalProps) {
  const [wordInput, setWordInput] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [editingWord, setEditingWord] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  useEffect(() => {
    if (!open) {
      setWordInput('');
      setFilterQuery('');
      setEditingWord(null);
      setEditDraft('');
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingWord !== null) {
          setEditingWord(null);
          setEditDraft('');
          onClearError();
        } else {
          onClose();
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, editingWord, onClearError, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const trimmedFilter = filterQuery.trim().toLowerCase();
  const visibleWords = trimmedFilter
    ? words.filter((word) => word.toLowerCase().includes(trimmedFilter))
    : words;

  const handleSubmitAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || !wordInput.trim()) return;
    const saved = await onAddWords(wordInput);
    if (saved) {
      setWordInput('');
    }
  };

  const handleStartEdit = (word: string) => {
    onClearError();
    setEditingWord(word);
    setEditDraft(word);
  };

  const handleCancelEdit = () => {
    onClearError();
    setEditingWord(null);
    setEditDraft('');
  };

  const handleSubmitEdit = async (e: FormEvent, oldWord: string) => {
    e.preventDefault();
    if (saving) return;
    const saved = await onEditWord(oldWord, editDraft);
    if (saved) {
      setEditingWord(null);
      setEditDraft('');
    }
  };

  return createPortal(
    <div
      id="admin-blocked-words-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-blocked-words-title"
      className="font-system-prose fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#091526]/55 backdrop-blur-sm"
      />

      <div className="animate-fade-up relative z-10 flex max-h-[88svh] w-full max-w-lg flex-col overflow-hidden rounded-[10px] border border-[#147FA8]/20 bg-white shadow-2xl">
        {/* Fixed Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#147FA8]/14 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2">
            <h2
              id="admin-blocked-words-title"
              className="truncate text-[16px] font-medium tracking-[0.03em] text-[#0F2638]"
            >
              违禁词库管理
            </h2>
            <span className="font-editorial-num shrink-0 rounded-full border border-[#147FA8]/20 bg-[#EEF7FA] px-2.5 py-0.5 text-[11px] text-[#48697B]">
              共 {words.length} 条
            </span>
            {saving && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#147FA8]" strokeWidth={1.5} />
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭违禁词库"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#147FA8]/20 text-[#48697B] transition-colors hover:border-[#0F2638] hover:text-[#0F2638]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {error && (
            <div
              role="alert"
              className="mb-3 rounded-[6px] border border-[#E8B2BA] bg-[#FDF1F3] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#9E4553]"
            >
              {error}
            </div>
          )}

          <p className="text-[11.5px] leading-relaxed text-[#6A8E9E]">
            自动统一全半角与大小写，并忽略空格、零宽字符及标点后校验昵称与正文。支持单条添加或用中/英文逗号批量导入。
          </p>

          <form
            onSubmit={(e) => {
              void handleSubmitAdd(e);
            }}
            className="mt-3.5 flex gap-2"
          >
            <input
              id="admin-blocked-word-input"
              type="text"
              value={wordInput}
              onChange={(e) => {
                setWordInput(e.target.value);
                onClearError();
              }}
              disabled={saving}
              placeholder="输入单个词，或用中/英文逗号批量导入"
              className="min-h-[44px] min-w-0 flex-1 rounded-[6px] border border-[#147FA8]/24 bg-[#F9FCFD] px-3 text-[13.5px] text-[#0F2638] placeholder:text-[#8CA3AE] focus:border-[#147FA8] focus:outline-none disabled:opacity-60"
            />
            <button
              id="admin-add-word-btn"
              type="submit"
              disabled={saving || !wordInput.trim()}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-[6px] bg-[#0F2638] px-4 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>添加</span>
            </button>
          </form>

          {words.length > 6 && (
            <div className="relative mt-3.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8CA3AE]"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="筛选当前词库..."
                aria-label="筛选违禁词"
                className="min-h-[40px] w-full rounded-[6px] border border-[#147FA8]/18 bg-[#F9FCFD] pr-3 pl-9 text-[12.5px] text-[#0F2638] placeholder:text-[#8CA3AE] focus:border-[#147FA8] focus:outline-none"
              />
            </div>
          )}

          <div className="mt-4">
            {loading && words.length === 0 ? (
              <div className="flex min-h-[120px] items-center justify-center gap-2 text-[12.5px] text-[#6A8E9E]">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                <span>正在加载违禁词库</span>
              </div>
            ) : words.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-[#147FA8]/22 bg-[#F9FCFD] px-4 py-8 text-center text-[12.5px] text-[#6A8E9E]">
                暂未配置违禁词
              </div>
            ) : visibleWords.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-[#147FA8]/22 bg-[#F9FCFD] px-4 py-6 text-center text-[12.5px] text-[#6A8E9E]">
                未找到匹配词条
              </div>
            ) : (
              <ul className="divide-y divide-[#147FA8]/12 rounded-[8px] border border-[#147FA8]/18 bg-[#F9FCFD]/60">
                {visibleWords.map((word) => {
                  const isEditing = editingWord === word;
                  return (
                    <li key={word} className="px-3 py-2.5">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            void handleSubmitEdit(e, word);
                          }}
                          className="flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            autoFocus
                            value={editDraft}
                            onChange={(e) => {
                              setEditDraft(e.target.value);
                              onClearError();
                            }}
                            disabled={saving}
                            aria-label="修改违禁词"
                            className="min-h-[36px] min-w-0 flex-1 rounded-[6px] border border-[#147FA8]/45 bg-white px-2.5 text-[13px] text-[#0F2638] focus:border-[#147FA8] focus:outline-none disabled:opacity-60"
                          />
                          <button
                            type="submit"
                            disabled={saving || !editDraft.trim()}
                            aria-label="保存修改"
                            className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-[6px] bg-[#147FA8] px-2.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>保存</span>
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={handleCancelEdit}
                            aria-label="取消修改"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-[#147FA8]/20 bg-white text-[#48697B] transition-colors hover:border-[#0F2638] hover:text-[#0F2638] disabled:opacity-50"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <span className="min-w-0 flex-1 break-words text-[13px] text-[#0F2638]">
                            {word}
                          </span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleStartEdit(word)}
                              aria-label="编辑该词条"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#147FA8]/18 bg-white text-[#48697B] transition-colors hover:border-[#147FA8] hover:text-[#147FA8] disabled:opacity-50"
                            >
                              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => onRemoveWord(word)}
                              aria-label="删除该词条"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8B2BA]/80 bg-white text-[#9E4553] transition-colors hover:bg-[#FDF1F3] disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#147FA8]/14 bg-[#F4FAFC]/70 px-4 py-3 sm:px-6">
          <span className="text-[11.5px] text-[#6A8E9E]">
            共 {words.length} 条 · 修改后即时生效
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[#147FA8]/25 bg-white px-5 text-[12px] font-medium text-[#0F2638] transition-colors hover:border-[#147FA8] hover:text-[#147FA8]"
          >
            返回
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
