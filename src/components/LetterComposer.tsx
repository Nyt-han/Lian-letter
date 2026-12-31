import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Save,
  Send,
  Star,
  Copy,
  Check,
  Download,
  Printer,
  Trash2,
  Files,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  LETTER_FONTS,
  Letter,
  LetterFontId,
  LetterOccasion,
  OCCASIONS,
  PAPER_THEMES,
  PaperThemeId,
  SEAL_COLORS,
  SealColorId,
} from '../types';
import { countWords, formatDateLong, readingMinutes } from '../lib/storage';
import { copyLetterAsText, downloadLetterAsHtml } from '../lib/exportHtml';
import { WaxSeal } from './WaxSeal';
import { NewYearAmbient } from './NewYearAmbient';

interface LetterComposerProps {
  letter: Letter;
  onChangeSave: (updated: Letter) => void;
  onBack: () => void;
  onSealAndPreview: (updated: Letter) => void;
  onPreview: (updated: Letter) => void;
  onDuplicate: (letter: Letter) => void;
  onRequestDelete: (letter: Letter) => void;
}

export function LetterComposer({
  letter,
  onChangeSave,
  onBack,
  onSealAndPreview,
  onPreview,
  onDuplicate,
  onRequestDelete,
}: LetterComposerProps) {
  const [draft, setDraft] = useState<Letter>(letter);
  const [saveState, setSaveState] = useState<'saved' | 'dirty'>('saved');
  const [copied, setCopied] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  const isFirstRender = useRef(true);
  const lastSavedJson = useRef<string>(JSON.stringify(letter));

  useEffect(() => {
    setDraft(letter);
    lastSavedJson.current = JSON.stringify(letter);
    isFirstRender.current = true;
    setSaveState('saved');
  }, [letter.id]);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(360, el.scrollHeight)}px`;
  }, [draft.body, draft.fontStyle]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const serialized = JSON.stringify(draft);
    if (serialized === lastSavedJson.current) return;

    setSaveState('dirty');
    const timer = window.setTimeout(() => {
      const saved: Letter = { ...draft, updatedAt: new Date().toISOString() };
      lastSavedJson.current = JSON.stringify(saved);
      onChangeSave(saved);
      setSaveState('saved');
    }, 800);

    return () => window.clearTimeout(timer);
  }, [draft, onChangeSave]);

  const saveImmediately = (override?: Partial<Letter>): Letter => {
    const updated: Letter = {
      ...draft,
      ...override,
      updatedAt: new Date().toISOString(),
    };
    setDraft(updated);
    lastSavedJson.current = JSON.stringify(updated);
    onChangeSave(updated);
    setSaveState('saved');
    return updated;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveImmediately();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const patch = <K extends keyof Letter>(key: K, value: Letter[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'recipientName' && typeof value === 'string') {
        const trimmed = value.trim();
        if (!prev.sealInitial || prev.sealInitial === (prev.recipientName?.[0] || '').toUpperCase()) {
          next.sealInitial = trimmed ? trimmed[0].toUpperCase() : 'D';
        }
      }
      return next;
    });
  };

  const paper = PAPER_THEMES[draft.paperTheme] || PAPER_THEMES.cotton;
  const font = LETTER_FONTS[draft.fontStyle] || LETTER_FONTS.serif;
  const words = countWords(draft.body);
  const sealInitial = (draft.sealInitial || draft.recipientName?.[0] || 'D').toUpperCase().slice(0, 1);

  const handleSeal = () => {
    const sealed = saveImmediately({
      status: 'sealed',
      sealedAt: new Date().toISOString(),
    });
    onSealAndPreview(sealed);
  };

  const handleCopy = async () => {
    try {
      await copyLetterAsText(draft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const renderInspector = () => (
    <div className="space-y-7 text-[#FAF6EC]">
      <section className="space-y-3.5">
        <h3 className="text-xs font-semibold text-[#F6E7C1]">Envelope details</h3>
        <div>
          <label htmlFor="comp-recipient" className="block text-xs text-[#9AA8C4] mb-1">
            To
          </label>
          <input
            id="comp-recipient"
            type="text"
            value={draft.recipientName}
            onChange={(e) => patch('recipientName', e.target.value)}
            placeholder="Recipient's name"
            className="w-full h-9 px-3 text-sm bg-[#131C31] border border-[#263552] rounded-lg text-[#FAF6EC] placeholder:text-[#7E8CA8] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
          />
        </div>
        <div>
          <label htmlFor="comp-relationship" className="block text-xs text-[#9AA8C4] mb-1">
            Relationship (optional)
          </label>
          <input
            id="comp-relationship"
            type="text"
            value={draft.recipientRelationship || ''}
            onChange={(e) => patch('recipientRelationship', e.target.value)}
            placeholder="Partner, Mother, Best friend"
            className="w-full h-9 px-3 text-sm bg-[#131C31] border border-[#263552] rounded-lg text-[#FAF6EC] placeholder:text-[#7E8CA8] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
          />
        </div>
        <div>
          <label htmlFor="comp-occasion" className="block text-xs text-[#9AA8C4] mb-1">
            Occasion
          </label>
          <select
            id="comp-occasion"
            value={draft.occasion}
            onChange={(e) => patch('occasion', e.target.value as LetterOccasion)}
            className="w-full h-9 px-2.5 text-sm bg-[#131C31] border border-[#263552] rounded-lg text-[#FAF6EC] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
          >
            {OCCASIONS.map((occ) => (
              <option key={occ} value={occ}>
                {occ}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="comp-open-date" className="block text-xs text-[#9AA8C4] mb-1">
            Open-on date (optional)
          </label>
          <input
            id="comp-open-date"
            type="date"
            value={draft.openOnDate || ''}
            onChange={(e) => patch('openOnDate', e.target.value || undefined)}
            className="w-full h-9 px-3 text-sm font-mono bg-[#131C31] border border-[#263552] rounded-lg text-[#FAF6EC] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
          />
          {draft.openOnDate && (
            <button
              type="button"
              onClick={() => patch('openOnDate', undefined)}
              className="mt-1 text-xs text-[#DFC079] hover:underline"
            >
              Remove date lock
            </button>
          )}
        </div>
      </section>

      <hr className="border-[#22304A]" />

      <section className="space-y-3">
        <h3 className="text-xs font-semibold text-[#F6E7C1]">Paper stock</h3>
        <div className="grid grid-cols-1 gap-1.5">
          {(Object.keys(PAPER_THEMES) as PaperThemeId[]).map((id) => {
            const p = PAPER_THEMES[id];
            const active = draft.paperTheme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => patch('paperTheme', id)}
                className={`flex items-center gap-3 px-2.5 py-2 rounded-lg text-left text-xs transition-colors border ${
                  active
                    ? 'border-[#DFC079] bg-[#DFC079]/10 text-[#FAF6EC] font-medium'
                    : 'border-transparent hover:bg-[#19243D] text-[#B8C2D8]'
                }`}
              >
                <span
                  className="w-5 h-5 rounded-full border shrink-0"
                  style={{ backgroundColor: p.bgHex, borderColor: p.borderHex }}
                />
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#22304A]" />

      <section className="space-y-3">
        <h3 className="text-xs font-semibold text-[#F6E7C1]">Letter typeface</h3>
        <div className="space-y-1.5">
          {(Object.keys(LETTER_FONTS) as LetterFontId[]).map((id) => {
            const f = LETTER_FONTS[id];
            const active = draft.fontStyle === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => patch('fontStyle', id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-[#DFC079] bg-[#DFC079]/10 text-[#FAF6EC]'
                    : 'border-[#263552] bg-[#131C31] text-[#B8C2D8] hover:bg-[#1A2640]'
                }`}
              >
                <span className="text-xs font-medium">{f.label}</span>
                <span className={`text-sm ${f.className}`}>{f.sample}</span>
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between pt-2 text-xs text-[#B8C2D8] cursor-pointer">
          <span>Show subtle ruled lines</span>
          <input
            type="checkbox"
            checked={draft.ruledLines}
            onChange={(e) => patch('ruledLines', e.target.checked)}
            className="w-4 h-4 accent-[#DFC079] rounded"
          />
        </label>
      </section>

      <hr className="border-[#22304A]" />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[#F6E7C1]">Wax seal</h3>
          <WaxSeal color={draft.sealColor} initial={sealInitial} size="sm" />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {(Object.keys(SEAL_COLORS) as SealColorId[]).map((id) => {
            const sc = SEAL_COLORS[id];
            const active = draft.sealColor === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => patch('sealColor', id)}
                title={sc.label}
                aria-label={`Select ${sc.label} wax seal`}
                className={`w-7 h-7 rounded-full transition-transform ${
                  active
                    ? 'ring-2 ring-offset-2 ring-offset-[#0D1424] ring-[#DFC079] scale-105'
                    : 'hover:scale-105 opacity-90'
                }`}
                style={{ backgroundColor: sc.hex }}
              />
            );
          })}
        </div>

        <div>
          <label htmlFor="comp-initial" className="block text-xs text-[#9AA8C4] mb-1">
            Seal monogram letter
          </label>
          <input
            id="comp-initial"
            type="text"
            maxLength={1}
            value={draft.sealInitial}
            onChange={(e) => patch('sealInitial', e.target.value.toUpperCase().slice(0, 1))}
            className="w-16 h-9 px-3 text-center font-serif text-lg bg-[#131C31] border border-[#263552] rounded-lg text-[#FAF6EC] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
          />
        </div>
      </section>

      <hr className="border-[#22304A]" />

      <section className="space-y-1.5">
        <h3 className="text-xs font-semibold text-[#F6E7C1] mb-2">Actions</h3>
        <button
          type="button"
          onClick={handleCopy}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#E5E9F2] rounded-lg hover:bg-[#1A2640] transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#DFC079]" /> : <Copy className="w-3.5 h-3.5 text-[#9AA8C4]" />}
          <span>{copied ? 'Copied letter text' : 'Copy plain text'}</span>
        </button>
        <button
          type="button"
          onClick={() => downloadLetterAsHtml(saveImmediately())}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#E5E9F2] rounded-lg hover:bg-[#1A2640] transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-[#9AA8C4]" />
          <span>Export shareable HTML keepsake</span>
        </button>
        <button
          type="button"
          onClick={() => onPreview(saveImmediately())}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#E5E9F2] rounded-lg hover:bg-[#1A2640] transition-colors"
        >
          <Printer className="w-3.5 h-3.5 text-[#9AA8C4]" />
          <span>Print or save as PDF</span>
        </button>
        <button
          type="button"
          onClick={() => onDuplicate(saveImmediately())}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#E5E9F2] rounded-lg hover:bg-[#1A2640] transition-colors"
        >
          <Files className="w-3.5 h-3.5 text-[#9AA8C4]" />
          <span>Duplicate letter</span>
        </button>
        <button
          type="button"
          onClick={() => onRequestDelete(draft)}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#FCA5A5] rounded-lg hover:bg-[#451A1E]/60 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete letter</span>
        </button>
      </section>
    </div>
  );

  return (
    <div className="relative min-h-screen flex flex-col ny-backdrop">
      <NewYearAmbient />

      {/* Composer Top Header */}
      <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-[#0D1424]/92 backdrop-blur-xs border-b border-[#22304A] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              saveImmediately();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B8C2D8] hover:text-[#DFC079] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <span className="text-[#324363] select-none">/</span>
          <span className="text-xs text-[#9AA8C4] font-mono tabular-nums whitespace-nowrap shrink-0">
            {saveState === 'saved' ? 'Saved' : 'Saving…'}
          </span>
          <span className="hidden md:inline text-[#324363] select-none">·</span>
          <span className="hidden md:inline text-xs text-[#B8C2D8] font-mono tabular-nums whitespace-nowrap shrink-0">
            {words} words · {readingMinutes(words)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => patch('favorite', !draft.favorite)}
            aria-label={draft.favorite ? 'Remove from favorites' : 'Mark as favorite'}
            className={`p-2 rounded-lg border transition-colors ${
              draft.favorite
                ? 'border-[#DFC079]/50 bg-[#DFC079]/15 text-[#DFC079]'
                : 'border-[#2E3F60] text-[#9AA8C4] hover:text-[#FAF6EC] hover:bg-[#1B2844]'
            }`}
          >
            <Star className={`w-4 h-4 ${draft.favorite ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setMobilePanelOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1B2844] whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Stationery</span>
          </button>

          <button
            type="button"
            onClick={() => onPreview(saveImmediately())}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1B2844] transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={() => saveImmediately({ status: draft.status === 'archived' ? 'draft' : draft.status })}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1B2844] transition-colors whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={handleSeal}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{draft.status === 'sealed' ? 'Update & view' : 'Seal letter'}</span>
          </button>
        </div>
      </header>

      {/* Main Writing Room */}
      <div className="relative z-10 flex-1 flex items-stretch">
        <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
          <div className="mx-auto max-w-[760px]">
            {/* Tactile Letter Sheet */}
            <div
              className={`rounded-md border shadow-2xl px-6 py-10 sm:px-14 sm:py-16 transition-colors duration-200 ${
                paper.isDark ? 'paper-grain-dark' : 'paper-grain'
              }`}
              style={{
                backgroundColor: paper.bgHex,
                borderColor: paper.borderHex,
                color: paper.textHex,
              }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-8 border-b text-xs font-mono tabular-nums"
                style={{ borderColor: paper.borderHex, color: paper.mutedHex }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span>To: {draft.recipientName || 'Someone special'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{draft.occasion}</span>
                </div>
                <span>{formatDateLong(draft.sealedAt || draft.updatedAt)}</span>
              </div>

              <input
                type="text"
                value={draft.title}
                onChange={(e) => patch('title', e.target.value)}
                placeholder="Give this letter a title…"
                aria-label="Letter title"
                className="w-full bg-transparent border-0 p-0 mb-7 font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-tight focus:outline-none placeholder:opacity-40"
                style={{ color: paper.textHex }}
              />

              <input
                type="text"
                value={draft.salutation}
                onChange={(e) => patch('salutation', e.target.value)}
                placeholder="My dearest,"
                aria-label="Salutation"
                className={`w-full bg-transparent border-0 p-0 mb-5 focus:outline-none placeholder:opacity-40 ${font.className} ${
                  draft.fontStyle === 'serif'
                    ? 'text-2xl italic'
                    : draft.fontStyle === 'mono'
                      ? 'text-sm font-medium'
                      : 'text-lg font-medium'
                }`}
                style={{ color: paper.textHex }}
              />

              <textarea
                ref={bodyRef}
                value={draft.body}
                onChange={(e) => patch('body', e.target.value)}
                placeholder="Start writing honestly, without rushing. Put down the memories from this year you want them to carry forward…"
                aria-label="Letter body"
                rows={12}
                className={`w-full min-h-[360px] resize-none bg-transparent border-0 p-0 focus:outline-none placeholder:opacity-40 ${font.className} ${
                  draft.fontStyle === 'serif'
                    ? 'text-[21px] leading-[1.72]'
                    : draft.fontStyle === 'mono'
                      ? 'text-[14.5px] leading-[32px]'
                      : 'text-[16px] leading-[1.78]'
                } ${
                  draft.ruledLines
                    ? paper.isDark
                      ? 'paper-ruled-dark'
                      : 'paper-ruled'
                    : ''
                }`}
                style={{ color: paper.textHex }}
              />

              <div className="mt-10 pt-4 flex flex-wrap items-end justify-between gap-6">
                <div className="flex-1 min-w-[200px] space-y-2">
                  <input
                    type="text"
                    value={draft.closing}
                    onChange={(e) => patch('closing', e.target.value)}
                    placeholder="Happy New Year, always,"
                    aria-label="Closing phrase"
                    className={`w-full bg-transparent border-0 p-0 focus:outline-none placeholder:opacity-40 ${font.className} ${
                      draft.fontStyle === 'serif'
                        ? 'text-xl'
                        : draft.fontStyle === 'mono'
                          ? 'text-sm'
                          : 'text-base'
                    }`}
                    style={{ color: paper.textHex }}
                  />
                  <input
                    type="text"
                    value={draft.signature}
                    onChange={(e) => patch('signature', e.target.value)}
                    placeholder="Your signature"
                    aria-label="Signature"
                    className="w-full bg-transparent border-0 p-0 font-serif text-3xl sm:text-4xl italic focus:outline-none placeholder:opacity-40"
                    style={{ color: paper.textHex }}
                  />
                </div>
                <WaxSeal color={draft.sealColor} initial={sealInitial} size="md" />
              </div>

              <div className="mt-10 pt-5 border-t" style={{ borderColor: paper.borderHex }}>
                <div className="flex items-baseline gap-2">
                  <span
                    className="text-sm font-serif italic shrink-0"
                    style={{ color: paper.mutedHex }}
                  >
                    P.S.
                  </span>
                  <input
                    type="text"
                    value={draft.postscript || ''}
                    onChange={(e) => patch('postscript', e.target.value)}
                    placeholder="Add an optional postscript note…"
                    aria-label="Postscript"
                    className={`w-full bg-transparent border-0 p-0 text-[15px] italic focus:outline-none placeholder:opacity-40 ${font.className}`}
                    style={{ color: paper.mutedHex }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#8D9CB8] font-mono tabular-nums">
              <span>{draft.status === 'sealed' ? 'Status: Sealed envelope' : draft.status === 'archived' ? 'Status: Archived' : 'Status: Draft'}</span>
              <span>Tip: Press Ctrl/⌘ + S to save immediately</span>
            </div>
          </div>
        </main>

        {/* Desktop Right Stationery Panel */}
        <aside className="hidden lg:block w-[292px] shrink-0 bg-[#0D1424]/92 backdrop-blur-xs border-l border-[#22304A] p-6 overflow-y-auto">
          {renderInspector()}
        </aside>
      </div>

      {/* Mobile Stationery Drawer */}
      {mobilePanelOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex justify-end bg-black/60"
          onClick={() => setMobilePanelOpen(false)}
        >
          <div
            className="w-full max-w-[320px] h-full bg-[#0D1424] border-l border-[#22304A] p-6 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <span className="font-serif text-xl font-semibold text-[#F6E7C1]">
                Stationery &amp; Seal
              </span>
              <button
                type="button"
                onClick={() => setMobilePanelOpen(false)}
                aria-label="Close stationery panel"
                className="p-1.5 text-[#9AA8C4] hover:text-[#FAF6EC] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderInspector()}
          </div>
        </div>
      )}
    </div>
  );
}
