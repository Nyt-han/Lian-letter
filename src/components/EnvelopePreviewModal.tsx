import { useEffect, useState } from 'react';
import {
  X,
  Copy,
  Check,
  Printer,
  Download,
  PenLine,
  Lock,
  MailOpen,
  RotateCcw,
} from 'lucide-react';
import { LETTER_FONTS, Letter, PAPER_THEMES } from '../types';
import {
  daysUntil,
  formatDateLong,
  isFutureDate,
  readingMinutes,
  countWords,
} from '../lib/storage';
import { copyLetterAsText, downloadLetterAsHtml } from '../lib/exportHtml';
import { WaxSeal } from './WaxSeal';
import { NewYearAmbient } from './NewYearAmbient';

interface EnvelopePreviewModalProps {
  letter: Letter | null;
  onClose: () => void;
  onEdit?: (letter: Letter) => void;
  initialOpened?: boolean;
}

export function EnvelopePreviewModal({
  letter,
  onClose,
  onEdit,
  initialOpened = false,
}: EnvelopePreviewModalProps) {
  const [opened, setOpened] = useState(initialOpened);
  const [flapOpen, setFlapOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bypassLock, setBypassLock] = useState(false);

  useEffect(() => {
    setOpened(initialOpened);
    setFlapOpen(false);
    setCopied(false);
    setBypassLock(false);
  }, [letter?.id, initialOpened]);

  useEffect(() => {
    if (!letter) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [letter, onClose]);

  if (!letter) return null;

  const paper = PAPER_THEMES[letter.paperTheme] || PAPER_THEMES.cotton;
  const font = LETTER_FONTS[letter.fontStyle] || LETTER_FONTS.serif;
  const dateLabel = formatDateLong(letter.sealedAt || letter.updatedAt);
  const locked = isFutureDate(letter.openOnDate) && !bypassLock;
  const words = countWords(letter.body);
  const initial = (letter.sealInitial || letter.recipientName?.[0] || 'D').toUpperCase().slice(0, 1);

  const handleBreakSeal = () => {
    if (locked) return;
    setFlapOpen(true);
    window.setTimeout(() => {
      setOpened(true);
    }, 420);
  };

  const handleRefold = () => {
    setOpened(false);
    setFlapOpen(false);
  };

  const handleCopy = async () => {
    try {
      await copyLetterAsText(letter);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in sandboxed preview
    }
  };

  const handlePrint = () => {
    if (!opened) {
      setOpened(true);
      window.setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  const paragraphs = letter.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col ny-backdrop overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview letter: ${letter.title}`}
      onClick={onClose}
    >
      <NewYearAmbient />
      {/* Top Action Bar */}
      <div
        className="no-print sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-8 py-3.5 bg-[#0D1424]/90 backdrop-blur-xs border-b border-[#24324D]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 flex items-center gap-3">
          <span className="font-serif text-lg font-semibold text-[#FAF6EC] truncate">
            {letter.title || 'Untitled letter'}
          </span>
          <span className="hidden sm:inline text-xs text-[#9AA8C4] whitespace-nowrap shrink-0">
            For {letter.recipientName || 'Someone special'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(letter)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1B2844] transition-colors whitespace-nowrap shrink-0"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1B2844] transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#DFC079]" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy text'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1B2844] transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Print</span>
          </button>
          <button
            type="button"
            onClick={() => downloadLetterAsHtml(letter)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export keepsake</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="p-2 text-[#9AA8C4] hover:text-[#FAF6EC] hover:bg-[#1B2844] rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div
        className="relative z-10 flex-1 flex items-center justify-center p-6 sm:p-12"
        onClick={(e) => e.stopPropagation()}
      >
        {!opened ? (
          <div className="w-full max-w-lg text-center">
            {/* Tactile Envelope */}
            <div
              className={`relative mx-auto w-full max-w-[460px] aspect-[16/10] rounded-lg border shadow-2xl overflow-hidden text-left flex flex-col justify-end p-7 sm:p-8 select-none ${
                paper.isDark ? 'paper-grain-dark' : 'paper-grain'
              }`}
              style={{
                backgroundColor: paper.bgHex,
                borderColor: paper.borderHex,
              }}
            >
              {/* Postage Stamp Mark */}
              <div
                className="absolute top-4 right-5 z-20 flex flex-col items-end font-mono text-[10px] leading-tight tracking-wide tabular-nums"
                style={{ color: paper.mutedHex }}
              >
                <span className="px-2 py-1 border rounded-xs" style={{ borderColor: paper.borderHex }}>
                  {dateLabel || 'Undated'}
                </span>
              </div>

              {/* Envelope Top Triangular Flap */}
              <div
                className={`envelope-flap absolute inset-x-0 top-0 h-[58%] z-10 pointer-events-none ${
                  flapOpen ? 'envelope-flap-open opacity-40' : ''
                }`}
                style={{
                  backgroundColor: paper.isDark ? '#1F2536' : '#EFECE4',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.08)',
                }}
              />

              {/* Wax Seal */}
              <button
                type="button"
                onClick={handleBreakSeal}
                disabled={locked}
                aria-label={locked ? 'Letter is time-locked' : 'Break wax seal and open letter'}
                className={`absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 rounded-full transition-transform duration-200 ${
                  locked
                    ? 'opacity-85 cursor-not-allowed'
                    : 'hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC079]'
                } ${flapOpen ? 'scale-90 opacity-0' : ''}`}
              >
                <WaxSeal color={letter.sealColor} initial={initial} size="lg" />
              </button>

              {/* Recipient Line */}
              <div className="relative z-10">
                <p className="font-serif text-2xl sm:text-3xl font-medium leading-tight" style={{ color: paper.textHex }}>
                  For {letter.recipientName || 'Someone special'}
                </p>
                <div
                  className="mt-1 flex items-center gap-2 text-xs"
                  style={{ color: paper.mutedHex }}
                >
                  <span>{letter.occasion}</span>
                  <span aria-hidden="true">·</span>
                  <span>{readingMinutes(words)}</span>
                </div>
              </div>
            </div>

            {locked && letter.openOnDate ? (
              <div className="mt-7 bg-[#131C31] border border-[#2C3B59] rounded-xl p-5 max-w-md mx-auto text-center shadow-lg">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DFC079] mb-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Sealed until {formatDateLong(letter.openOnDate)}</span>
                </div>
                <p className="text-sm text-[#B8C2D8] mb-4 tabular-nums">
                  {daysUntil(letter.openOnDate)} days remaining before the intended opening date.
                </p>
                <button
                  type="button"
                  onClick={() => setBypassLock(true)}
                  className="px-4 py-2 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1E2B46] transition-colors whitespace-nowrap"
                >
                  Preview letter anyway
                </button>
              </div>
            ) : (
              <div className="mt-7 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={handleBreakSeal}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] rounded-lg shadow-md transition-colors whitespace-nowrap"
                >
                  <MailOpen className="w-4 h-4" />
                  <span>Break seal &amp; read letter</span>
                </button>
                <span className="text-xs text-[#B8C2D8]">
                  Or click the wax seal directly
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full max-w-[700px] letter-rise">
            <article
              className={`print-letter-sheet rounded-md border shadow-2xl px-8 py-12 sm:px-14 sm:py-16 ${
                paper.isDark ? 'paper-grain-dark' : 'paper-grain'
              } ${font.className}`}
              style={{
                backgroundColor: paper.bgHex,
                borderColor: paper.borderHex,
                color: paper.textHex,
              }}
            >
              {/* Letterhead meta */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-9 border-b font-mono text-xs tabular-nums"
                style={{ borderColor: paper.borderHex, color: paper.mutedHex }}
              >
                <div className="flex items-center gap-2">
                  <span>{letter.occasion}</span>
                  <span aria-hidden="true">·</span>
                  <span>For {letter.recipientName || 'Someone special'}</span>
                </div>
                <span>{dateLabel}</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-tight text-balance mb-7">
                {letter.title || 'Untitled letter'}
              </h1>

              {letter.salutation && (
                <p
                  className={`mb-6 ${
                    letter.fontStyle === 'serif'
                      ? 'text-2xl italic'
                      : letter.fontStyle === 'mono'
                        ? 'text-sm font-medium'
                        : 'text-lg font-medium'
                  }`}
                >
                  {letter.salutation}
                </p>
              )}

              <div className="space-y-5">
                {paragraphs.length > 0 ? (
                  paragraphs.map((para, i) => (
                    <p
                      key={i}
                      className={`whitespace-pre-line ${
                        letter.fontStyle === 'serif'
                          ? 'text-xl leading-[1.72]'
                          : letter.fontStyle === 'mono'
                            ? 'text-[14.5px] leading-[1.85]'
                            : 'text-[16px] leading-[1.78]'
                      }`}
                    >
                      {para}
                    </p>
                  ))
                ) : (
                  <p className="italic opacity-60">This letter has no body text yet.</p>
                )}
              </div>

              <div className="mt-12 flex items-end justify-between gap-6">
                <div>
                  {letter.closing && (
                    <p
                      className={
                        letter.fontStyle === 'serif'
                          ? 'text-xl'
                          : letter.fontStyle === 'mono'
                            ? 'text-sm'
                            : 'text-base'
                      }
                    >
                      {letter.closing}
                    </p>
                  )}
                  {letter.signature && (
                    <p className="font-serif text-3xl sm:text-4xl italic mt-2 leading-none">
                      {letter.signature}
                    </p>
                  )}
                </div>
                <WaxSeal color={letter.sealColor} initial={initial} size="md" />
              </div>

              {letter.postscript && (
                <div
                  className="mt-10 pt-5 border-t italic text-[15px] leading-relaxed"
                  style={{ borderColor: paper.borderHex, color: paper.mutedHex }}
                >
                  P.S. {letter.postscript}
                </div>
              )}
            </article>

            <div className="no-print mt-6 flex items-center justify-center">
              <button
                type="button"
                onClick={handleRefold}
                className="inline-flex items-center gap-1.5 text-xs text-white/90 hover:text-white underline underline-offset-4 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Fold letter back into envelope</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
