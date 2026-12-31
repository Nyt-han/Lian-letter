import { FormEvent, useState } from 'react';
import { Eye, EyeOff, ArrowRight, Lock, HelpCircle } from 'lucide-react';
import { VAULT_HINT_TEXT, unlockWithPassword } from '../lib/storage';
import { MEDIA_ASSETS, UserProfile } from '../types';
import { ImageWithFallback } from './ImageWithFallback';
import { NewYearAmbient } from './NewYearAmbient';

interface AuthPageProps {
  onAuthenticated: (user: UserProfile) => void;
}

export function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const upcomingYear = new Date().getFullYear() + 1;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await unlockWithPassword(password);
      if (res.error || !res.user) {
        setError(res.error || 'Incorrect password. Please try again.');
      } else {
        onAuthenticated(res.user);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full ny-backdrop grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <NewYearAmbient />

      {/* Left: Midnight New Year Password-Only Entry */}
      <div className="relative z-10 lg:col-span-6 xl:col-span-5 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 bg-[#0E1526]/78 backdrop-blur-[2px] border-b lg:border-b-0 lg:border-r border-[#C8A252]/20 text-white">
        <header className="flex items-center justify-between gap-4">
          <span className="font-serif text-2xl font-semibold tracking-wide text-[#F6E7C1] whitespace-nowrap shrink-0">
            Liam's Letter
          </span>
          <span className="text-xs font-mono tabular-nums text-[#C8A252] whitespace-nowrap shrink-0">
            {`New Year ${upcomingYear}`}
          </span>
        </header>

        <main className="w-full max-w-md mx-auto py-14 lg:py-16">
          <p className="text-xs font-medium text-[#DFC079] mb-3 tracking-wide">
            A private letter waiting for you
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FAF6EC] leading-[1.08] tracking-tight text-balance mb-4">
            Enter the password to open it.
          </h1>
          <p className="text-sm sm:text-[15px] text-[#B8C2D8] leading-relaxed mb-8">
            Before the year ends, there is something heartfelt sealed inside for someone special.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[#E5E9F2] mb-2"
              >
                Password
              </label>

              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#DFC079]/80 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoFocus
                  autoComplete="off"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter password"
                  className="w-full h-12 pl-10 pr-11 text-sm text-[#FAF6EC] bg-[#151F36] border border-[#2C3A57] rounded-lg placeholder:text-[#7E8CA8] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/40 focus:border-[#DFC079] transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#9AA8C4] hover:text-[#FAF6EC] rounded-md transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="px-3.5 py-2.5 text-sm text-[#FECACA] bg-[#451A1E]/80 border border-[#7F1D1D] rounded-lg"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 mt-2 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC079]"
            >
              <span>{submitting ? 'Opening…' : 'Open letter'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                aria-expanded={showHint}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DFC079] hover:text-[#F3DC9E] transition-colors whitespace-nowrap"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide hint' : 'Hint'}</span>
              </button>

              {showHint && (
                <div
                  role="status"
                  className="w-full px-4 py-3 text-center text-sm sm:text-[15px] font-roman font-bold not-italic tracking-wide text-[#F6E7C1] bg-[#16213B]/90 border border-[#DFC079]/35 rounded-lg leading-relaxed"
                >
                  “{VAULT_HINT_TEXT}”
                </div>
              )}
            </div>
          </form>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#C8A252]/15 text-xs text-[#8D9CB8]">
          <span>Liam's Letter</span>
          <span>Happy New Year</span>
        </footer>
      </div>

      {/* Right: Full-Height New Year Candlelit Writing Desk Photograph */}
      <aside className="relative z-10 lg:col-span-6 xl:col-span-7 min-h-[340px] lg:min-h-screen overflow-hidden bg-[#0E1526]/40">
        <ImageWithFallback
          src={MEDIA_ASSETS.newYearDesk}
          alt="Candlelit wooden writing desk on New Year Eve with ivory stationery, antique gold wax seal, and frost-edged window overlooking golden fireworks"
          fallbackTitle="Write before the year turns"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/90 via-[#0E1526]/30 to-[#0E1526]/20"
          aria-hidden="true"
        />
        <div className="relative z-10 h-full flex flex-col justify-end p-8 sm:p-12 lg:p-16 text-white">
          <div className="max-w-lg">
            <blockquote className="font-serif text-2xl sm:text-3xl italic font-normal leading-snug text-[#FAF6EC] text-balance mb-4">
              “Before the year turns, leave a quiet letter for the person who made it worth remembering.”
            </blockquote>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#DFC079]/90">
              <span>New Year stationery</span>
              <span aria-hidden="true">·</span>
              <span>Sealed with gold wax</span>
              <span aria-hidden="true">·</span>
              <span>Just for you</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
