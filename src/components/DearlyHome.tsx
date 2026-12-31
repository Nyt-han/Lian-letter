import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LETTER_FONTS, Letter, PAPER_THEMES } from '../types';
import { formatDateLong } from '../lib/storage';
import { MEMORIES, MemoryItem, PHOTO_COUNT, VIDEO_COUNT } from '../data/memories';
import { NewYearAmbient } from './NewYearAmbient';
import { WaxSeal } from './WaxSeal';
import { ImageWithFallback } from './ImageWithFallback';

const LETTER_SONG_SRC =
  '/assets/aistudio/H.E.R._-_Best_Part__Lyrics__Ft._Daniel_Caesar_35006bc6.mp3';

type EnvelopePhase = 'sealed' | 'cracking' | 'flap' | 'sliding' | 'open';

const SEAL_SPARKS = [
  { tx: '-54px', ty: '-36px', size: 5, color: '#F6E2A8', delay: '0ms' },
  { tx: '58px', ty: '-32px', size: 4, color: '#FFF8E1', delay: '30ms' },
  { tx: '-68px', ty: '8px', size: 4, color: '#DFC079', delay: '40ms' },
  { tx: '72px', ty: '12px', size: 5, color: '#F6E2A8', delay: '20ms' },
  { tx: '-34px', ty: '-64px', size: 4, color: '#FFF8E1', delay: '50ms' },
  { tx: '36px', ty: '-60px', size: 5, color: '#DFC079', delay: '10ms' },
  { tx: '-42px', ty: '48px', size: 3.5, color: '#F5C6CE', delay: '60ms' },
  { tx: '44px', ty: '44px', size: 4, color: '#F6E2A8', delay: '45ms' },
  { tx: '0px', ty: '-72px', size: 4, color: '#FFFFFF', delay: '35ms' },
  { tx: '0px', ty: '58px', size: 3.5, color: '#DFC079', delay: '55ms' },
];

interface DearlyHomeProps {
  letter: Letter;
  onLock: () => void;
}

export function DearlyHome({ letter, onLock }: DearlyHomeProps) {
  const [openPhase, setOpenPhase] = useState<EnvelopePhase>('sealed');
  const [hasStartedAudio, setHasStartedAudio] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const isEnvelopeOpen = openPhase === 'open';
  const isAnimating = openPhase !== 'sealed' && openPhase !== 'open';
  const isSealCracking = openPhase === 'cracking' || openPhase === 'flap';
  const isFlapOpen = openPhase === 'flap' || openPhase === 'sliding';
  const isSheetSliding = openPhase === 'sliding';

  const paper = PAPER_THEMES[letter.paperTheme] || PAPER_THEMES.parchment;
  const font = LETTER_FONTS[letter.fontStyle] || LETTER_FONTS.serif;
  const dateLabel = formatDateLong(letter.sealedAt || letter.updatedAt);

  const paragraphs = useMemo(
    () => letter.body.split(/\n{2,}/).filter((p) => p.trim().length > 0),
    [letter.body]
  );

  const activeMemory: MemoryItem | null =
    lightboxIndex !== null && MEMORIES[lightboxIndex]
      ? MEMORIES[lightboxIndex]
      : null;

  const clearOpeningTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearOpeningTimers();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  const handleBreakSeal = () => {
    if (isAnimating || isEnvelopeOpen) return;

    const audio = audioRef.current;
    if (audio) {
      audio.volume = 0.8;
      audio
        .play()
        .then(() => {
          setHasStartedAudio(true);
          setIsPlayingAudio(true);
        })
        .catch(() => {
          setHasStartedAudio(true);
          setIsPlayingAudio(false);
        });
    }

    clearOpeningTimers();
    setOpenPhase('cracking');
    timersRef.current.push(
      window.setTimeout(() => setOpenPhase('flap'), 240),
      window.setTimeout(() => setOpenPhase('sliding'), 720),
      window.setTimeout(() => setOpenPhase('open'), 1360)
    );
  };

  const handleToggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => setIsPlayingAudio(false));
    } else {
      audio.pause();
      setIsPlayingAudio(false);
    }
  };

  const handleLock = () => {
    clearOpeningTimers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    onLock();
  };

  const handleFoldBack = () => {
    clearOpeningTimers();
    setOpenPhase('sealed');
    const el = document.getElementById('letter');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStepLightbox = useCallback(
    (delta: number) => {
      if (lightboxIndex === null || MEMORIES.length === 0) return;
      const next = (lightboxIndex + delta + MEMORIES.length) % MEMORIES.length;
      setLightboxIndex(next);
    },
    [lightboxIndex]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        handleStepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepLightbox(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, handleStepLightbox]);

  return (
    <div className="relative min-h-screen ny-backdrop text-[#FAF6EC] flex flex-col">
      <div className="no-print">
        <NewYearAmbient />
      </div>

      <audio ref={audioRef} src={LETTER_SONG_SRC} loop preload="auto" />

      {/* Minimal Header: Wordmark · Audio Toggle / Lock */}
      <header className="no-print sticky top-0 z-30 border-b border-[#C8A252]/18 bg-[#0E1526]/82 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#letter"
            className="font-serif text-2xl font-semibold tracking-wide text-[#F6E7C1] hover:text-[#FFF8E6] transition-colors whitespace-nowrap shrink-0"
          >
            Liam&apos;s Letter
          </a>

          <div className="flex items-center gap-1.5">
            {hasStartedAudio && (
              <button
                type="button"
                onClick={handleToggleAudio}
                className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#DFC079] hover:text-[#F6E7C1] hover:bg-[#1A2540] transition-colors shrink-0"
                aria-label={isPlayingAudio ? 'Pause music' : 'Play music'}
                title={isPlayingAudio ? 'Pause music' : 'Play music'}
              >
                {isPlayingAudio ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-xs sm:text-sm text-[#B8C2D8] hover:text-[#F6E7C1] hover:bg-[#1A2540] transition-colors whitespace-nowrap shrink-0"
              aria-label="Lock letter"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      {/* Single Scrollable Flow: Open Letter followed by Memories */}
      <main className="relative z-10 flex-1 w-full">
        {/* Letter Section */}
        <section
          id="letter"
          className="scroll-mt-16 max-w-3xl mx-auto px-4 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-20 min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center"
        >
          {!isEnvelopeOpen ? (
            <div className="w-full max-w-[460px] text-center envelope-stage">
              <p
                className={`text-xs font-medium tracking-wide text-[#DFC079] mb-2 transition-opacity duration-300 ${
                  openPhase !== 'sealed' ? 'opacity-0' : 'opacity-100'
                }`}
              >
                New Year Letter
              </p>
              <h1
                className={`font-serif text-3xl sm:text-4xl font-semibold text-[#FAF6EC] tracking-tight mb-12 sm:mb-14 transition-opacity duration-300 ${
                  openPhase !== 'sealed' ? 'opacity-0' : 'opacity-100'
                }`}
              >
                For {letter.recipientName}
              </h1>

              <button
                type="button"
                onClick={handleBreakSeal}
                disabled={isAnimating}
                className={`envelope-card group relative w-full aspect-[16/10] mx-auto block rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC079] ${
                  openPhase === 'sealed' ? 'hover:-translate-y-1' : ''
                } ${isSheetSliding ? 'envelope-card-exit' : ''}`}
                aria-label="Break wax seal and open letter"
              >
                {/* Inner back lining of the envelope */}
                <div
                  className="absolute inset-0 rounded-lg border overflow-hidden"
                  style={{
                    backgroundColor: '#E5DCC9',
                    borderColor: paper.borderHex,
                    boxShadow: '0 28px 70px rgba(0, 0, 0, 0.44)',
                  }}
                />

                {/* Folded letter sheet sliding upward out of the envelope */}
                <div
                  className={`envelope-peek-sheet absolute inset-x-4 top-2 bottom-3 rounded-sm border paper-grain px-5 pt-5 pb-4 text-left pointer-events-none z-10 ${
                    isSheetSliding ? 'envelope-peek-sheet-rise' : ''
                  }`}
                  style={{
                    backgroundColor: paper.bgHex,
                    borderColor: paper.borderHex,
                    color: paper.textHex,
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.16)',
                  }}
                  aria-hidden="true"
                >
                  <p className="font-serif text-lg font-semibold leading-snug">
                    {letter.title}
                  </p>
                  <p className="font-serif italic text-sm mt-1.5" style={{ color: paper.mutedHex }}>
                    {letter.salutation}
                  </p>
                  <div className="mt-3 space-y-1.5 opacity-35">
                    <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: paper.mutedHex }} />
                    <div className="h-1.5 w-[92%] rounded-full" style={{ backgroundColor: paper.mutedHex }} />
                    <div className="h-1.5 w-[78%] rounded-full" style={{ backgroundColor: paper.mutedHex }} />
                  </div>
                </div>

                {/* Front pocket of the envelope */}
                <div
                  className="absolute inset-0 rounded-lg border overflow-hidden z-20 pointer-events-none"
                  style={{
                    backgroundColor: paper.bgHex,
                    borderColor: paper.borderHex,
                    clipPath: 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)',
                  }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg, transparent 49.4%, ${paper.borderHex} 49.8%, transparent 50.4%), linear-gradient(225deg, transparent 49.4%, ${paper.borderHex} 49.8%, transparent 50.4%)`,
                    }}
                  />

                  {/* Recipient stamp on lower left */}
                  <div className="absolute inset-x-6 bottom-5 sm:inset-x-7 sm:bottom-6">
                    <div
                      className="font-serif text-xl sm:text-2xl font-semibold leading-tight"
                      style={{ color: paper.textHex }}
                    >
                      For {letter.recipientName}
                    </div>
                    <div className="text-xs mt-1" style={{ color: paper.mutedHex }}>
                      {letter.occasion} · {dateLabel}
                    </div>
                  </div>
                </div>

                {/* Animated top triangular flap (lifts in 3D behind the rising sheet) */}
                <div
                  className={`envelope-flap absolute inset-x-0 top-0 h-[58%] rounded-t-lg ${
                    isFlapOpen ? 'envelope-flap-open z-0' : 'z-30'
                  }`}
                  style={{
                    backgroundColor: '#ECE4D3',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    borderBottom: `1px solid ${paper.borderHex}`,
                  }}
                />

                {/* Wax seal + breaking shards + golden sparkle burst */}
                {openPhase === 'sealed' && (
                  <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-40 transition-transform duration-300 group-hover:scale-105">
                    <WaxSeal color={letter.sealColor} initial={letter.sealInitial} size="lg" />
                  </div>
                )}

                {isSealCracking && (
                  <div className="pointer-events-none absolute left-1/2 top-[52%] z-40" aria-hidden="true">
                    {/* Expanding gold ring */}
                    <span
                      className="seal-burst-ring absolute left-1/2 top-1/2 w-16 h-16 rounded-full border-2 border-[#DFC079]"
                    />
                    {/* Sparkles radiating outward */}
                    {SEAL_SPARKS.map((sp, i) => (
                      <span
                        key={i}
                        className="seal-spark absolute -left-1 -top-1 rounded-full"
                        style={{
                          width: `${sp.size}px`,
                          height: `${sp.size}px`,
                          backgroundColor: sp.color,
                          boxShadow: `0 0 8px ${sp.color}`,
                          ['--tx' as string]: sp.tx,
                          ['--ty' as string]: sp.ty,
                          animationDelay: sp.delay,
                        }}
                      />
                    ))}
                    {/* Whole seal pulse */}
                    <div className="seal-breaking absolute left-1/2 top-1/2">
                      <WaxSeal color={letter.sealColor} initial={letter.sealInitial} size="lg" />
                    </div>
                    {/* Split wax shards flying left & right */}
                    <div className="seal-shard-left absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                      <WaxSeal color={letter.sealColor} initial={letter.sealInitial} size="lg" />
                    </div>
                    <div className="seal-shard-right absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                      <WaxSeal color={letter.sealColor} initial={letter.sealInitial} size="lg" />
                    </div>
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={handleBreakSeal}
                disabled={isAnimating}
                className={`mt-8 inline-flex items-center justify-center gap-2 h-11 px-7 text-sm font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] disabled:opacity-0 disabled:pointer-events-none rounded-lg transition-all duration-300 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC079] ${
                  openPhase !== 'sealed' ? 'opacity-0 translate-y-2' : 'opacity-100'
                }`}
              >
                <span>Break seal &amp; read letter</span>
              </button>
            </div>
          ) : (
            <div className="w-full max-w-2xl">
              <article
                className={`rounded-md border paper-grain px-6 py-10 sm:px-14 sm:py-16 letter-rise ${font.className}`}
                style={{
                  backgroundColor: paper.bgHex,
                  borderColor: paper.borderHex,
                  color: paper.textHex,
                  boxShadow: '0 30px 80px rgba(0, 0, 0, 0.45)',
                }}
              >
                <div
                  className="letter-ink flex flex-wrap items-center justify-between gap-3 pb-5 mb-9 border-b font-mono text-xs tabular-nums"
                  style={{
                    borderColor: paper.borderHex,
                    color: paper.mutedHex,
                    animationDelay: '180ms',
                  }}
                >
                  <span>{letter.occasion}</span>
                  <span>{dateLabel}</span>
                </div>

                {letter.title && (
                  <h1
                    className="letter-ink font-serif text-3xl sm:text-[34px] font-semibold leading-tight tracking-tight mb-7"
                    style={{ animationDelay: '260ms' }}
                  >
                    {letter.title}
                  </h1>
                )}

                {letter.salutation && (
                  <p
                    className="letter-ink text-lg sm:text-[21px] italic mb-6"
                    style={{ animationDelay: '340ms' }}
                  >
                    {letter.salutation}
                  </p>
                )}

                <div className="space-y-5 text-[18px] sm:text-[20px] leading-[1.78]">
                  {paragraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className="letter-ink whitespace-pre-wrap"
                      style={{ animationDelay: `${420 + idx * 90}ms` }}
                    >
                      {para}
                    </p>
                  ))}
                </div>

                <div
                  className="letter-ink mt-12 flex items-end justify-between gap-6"
                  style={{ animationDelay: `${420 + paragraphs.length * 90 + 60}ms` }}
                >
                  <div>
                    {letter.closing && (
                      <p className="text-lg sm:text-[19px]">{letter.closing}</p>
                    )}
                    {letter.signature && (
                      <p className="font-serif text-3xl italic font-medium mt-1.5">
                        {letter.signature}
                      </p>
                    )}
                  </div>
                  <WaxSeal color={letter.sealColor} initial={letter.sealInitial} size="md" />
                </div>
              </article>

              <div className="letter-ink mt-7 flex items-center justify-start px-1" style={{ animationDelay: '900ms' }}>
                <button
                  type="button"
                  onClick={handleFoldBack}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-[#E5E9F2] bg-[#151F36]/90 border border-[#C8A252]/25 hover:border-[#DFC079]/60 rounded-md transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Fold back</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Memories Section (directly below on the same scrollable page) */}
        <section
          id="memories"
          className="scroll-mt-16 max-w-6xl mx-auto px-4 sm:px-8 pt-10 pb-20 sm:pt-14 sm:pb-28 border-t border-[#C8A252]/18"
        >
          <div className="pb-7 mb-8 border-b border-[#C8A252]/18">
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FAF6EC] tracking-tight leading-none">
              Our memories
            </h2>
            <p className="mt-2.5 text-sm text-[#B8C2D8] tabular-nums">
              {PHOTO_COUNT} photos · {VIDEO_COUNT} videos
            </p>
          </div>

          {/* Natural-ratio editorial masonry gallery */}
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {MEMORIES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative block w-full break-inside-avoid rounded-xl overflow-hidden bg-[#121B30] border border-[#C8A252]/16 hover:border-[#DFC079]/55 transition-colors text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC079]"
                aria-label={`Open ${item.type}: ${item.caption}`}
              >
                <div className="overflow-hidden">
                  {item.type === 'photo' ? (
                    <ImageWithFallback
                      src={item.src}
                      alt={item.alt}
                      fallbackTitle={item.caption}
                      className="w-full h-auto block transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="relative w-full bg-[#0A0F1D]">
                      <video
                        src={item.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        className="w-full h-auto block transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                      />
                    </div>
                  )}
                </div>

                <div className="px-4 py-3 border-t border-[#C8A252]/12 bg-[#121B30]">
                  <p className="text-sm font-medium text-[#FAF6EC] leading-snug">
                    {item.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Fullscreen Lightbox for Photos & Videos */}
      {activeMemory && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#070B14]/95 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={activeMemory.caption}
        >
          <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-white/10 shrink-0">
            <span className="text-xs font-mono tabular-nums text-[#B8C2D8]">
              {lightboxIndex + 1} / {MEMORIES.length}
            </span>
            <p className="text-sm text-[#FAF6EC] font-medium truncate">
              {activeMemory.caption}
            </p>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="p-2 rounded-md text-[#C6CFE3] hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 min-h-0 flex items-center justify-center p-4 sm:p-10"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
          >
            {MEMORIES.length > 1 && (
              <button
                type="button"
                onClick={() => handleStepLightbox(-1)}
                className="absolute left-3 sm:left-6 z-10 w-10 h-10 rounded-full bg-[#151F36]/85 border border-white/15 text-[#FAF6EC] hover:bg-[#1E2C4B] flex items-center justify-center transition-colors"
                aria-label="Previous memory"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {activeMemory.type === 'photo' ? (
              <img
                key={activeMemory.id}
                src={activeMemory.src}
                alt={activeMemory.alt}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl select-none"
              />
            ) : (
              <video
                key={activeMemory.id}
                src={activeMemory.src}
                controls
                autoPlay
                loop
                playsInline
                className="max-w-full max-h-full rounded-lg shadow-2xl bg-black"
              />
            )}

            {MEMORIES.length > 1 && (
              <button
                type="button"
                onClick={() => handleStepLightbox(1)}
                className="absolute right-3 sm:right-6 z-10 w-10 h-10 rounded-full bg-[#151F36]/85 border border-white/15 text-[#FAF6EC] hover:bg-[#1E2C4B] flex items-center justify-center transition-colors"
                aria-label="Next memory"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
