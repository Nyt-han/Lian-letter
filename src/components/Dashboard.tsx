import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Star,
  Mail,
  Archive,
  Users,
  BookOpen,
  Settings,
  Lock,
  Menu,
  X,
  Eye,
  PenLine,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  FileText,
} from 'lucide-react';
import {
  LETTER_FONTS,
  Letter,
  LetterTemplate,
  MEDIA_ASSETS,
  PAPER_THEMES,
  UserProfile,
} from '../types';
import {
  countWords,
  formatShortDate,
  isFutureDate,
  readingMinutes,
} from '../lib/storage';
import { LETTER_TEMPLATES } from '../lib/templates';
import { downloadLetterAsHtml } from '../lib/exportHtml';
import { WaxSeal } from './WaxSeal';
import { ImageWithFallback } from './ImageWithFallback';
import { NewYearAmbient } from './NewYearAmbient';

export type DashboardSection =
  | 'all'
  | 'drafts'
  | 'sealed'
  | 'favorites'
  | 'archived'
  | 'recipients'
  | 'templates'
  | 'settings';

interface DashboardProps {
  user: UserProfile;
  letters: Letter[];
  onCreateBlank: (recipientName?: string, relationship?: string) => void;
  onUseTemplate: (template: LetterTemplate) => void;
  onEditLetter: (letter: Letter) => void;
  onPreviewLetter: (letter: Letter) => void;
  onToggleFavorite: (letterId: string) => void;
  onToggleArchive: (letterId: string) => void;
  onRequestDelete: (letter: Letter) => void;
  onUpdateProfile: (updates: {
    name: string;
    defaultSignature: string;
    defaultSalutation: string;
  }) => void;
  onImportLetters: (letters: Letter[]) => void;
  onRequestClearAll: () => void;
  onSignOut: () => void;
}

type SortKey = 'updated_desc' | 'updated_asc' | 'title_asc' | 'words_desc';

export function Dashboard({
  user,
  letters,
  onCreateBlank,
  onUseTemplate,
  onEditLetter,
  onPreviewLetter,
  onToggleFavorite,
  onToggleArchive,
  onRequestDelete,
  onUpdateProfile,
  onImportLetters,
  onRequestClearAll,
  onSignOut,
}: DashboardProps) {
  const [section, setSection] = useState<DashboardSection>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('updated_desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Settings form state
  const [profileName, setProfileName] = useState(user.name);
  const [profileSig, setProfileSig] = useState(user.defaultSignature);
  const [profileSalutation, setProfileSalutation] = useState(user.defaultSalutation);
  const [profileFeedback, setProfileFeedback] = useState('');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const upcomingYear = new Date().getFullYear() + 1;

  const stats = useMemo(() => {
    const active = letters.filter((l) => l.status !== 'archived');
    const sealed = letters.filter((l) => l.status === 'sealed').length;
    const drafts = letters.filter((l) => l.status === 'draft').length;
    const favorites = letters.filter((l) => l.favorite && l.status !== 'archived').length;
    const archived = letters.filter((l) => l.status === 'archived').length;
    const totalWords = letters.reduce((acc, l) => acc + countWords(l.body), 0);
    const recipientSet = new Set(
      letters.map((l) => l.recipientName.trim().toLowerCase()).filter(Boolean)
    );
    return {
      total: active.length,
      sealed,
      drafts,
      favorites,
      archived,
      totalWords,
      recipients: recipientSet.size,
    };
  }, [letters]);

  const recipientSummaries = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        relationship: string;
        total: number;
        sealed: number;
        words: number;
        lastUpdated: string;
      }
    >();

    for (const l of letters) {
      const name = l.recipientName.trim() || 'Unnamed recipient';
      const key = name.toLowerCase();
      const existing = map.get(key);
      const w = countWords(l.body);
      if (!existing) {
        map.set(key, {
          key,
          name,
          relationship: l.recipientRelationship || '',
          total: 1,
          sealed: l.status === 'sealed' ? 1 : 0,
          words: w,
          lastUpdated: l.updatedAt,
        });
      } else {
        existing.total += 1;
        if (l.status === 'sealed') existing.sealed += 1;
        existing.words += w;
        if (!existing.relationship && l.recipientRelationship) {
          existing.relationship = l.recipientRelationship;
        }
        if (l.updatedAt > existing.lastUpdated) {
          existing.lastUpdated = l.updatedAt;
        }
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      b.lastUpdated.localeCompare(a.lastUpdated)
    );
  }, [letters]);

  const filteredLetters = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = letters.filter((l) => {
      if (section === 'all' && l.status === 'archived') return false;
      if (section === 'drafts' && l.status !== 'draft') return false;
      if (section === 'sealed' && l.status !== 'sealed') return false;
      if (section === 'favorites' && (!l.favorite || l.status === 'archived')) return false;
      if (section === 'archived' && l.status !== 'archived') return false;

      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.recipientName.toLowerCase().includes(q) ||
        l.occasion.toLowerCase().includes(q) ||
        l.body.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      if (sortBy === 'updated_asc') return a.updatedAt.localeCompare(b.updatedAt);
      if (sortBy === 'title_asc') return a.title.localeCompare(b.title);
      if (sortBy === 'words_desc') return countWords(b.body) - countWords(a.body);
      return b.updatedAt.localeCompare(a.updatedAt);
    });

    return list;
  }, [letters, section, query, sortBy]);

  const navItems: {
    id: DashboardSection;
    label: string;
    icon: typeof Mail;
    count?: number;
  }[] = [
    { id: 'all', label: 'All letters', icon: FileText, count: stats.total },
    { id: 'drafts', label: 'Drafts', icon: PenLine, count: stats.drafts },
    { id: 'sealed', label: 'Sealed', icon: Mail, count: stats.sealed },
    { id: 'favorites', label: 'Favorites', icon: Star, count: stats.favorites },
    { id: 'archived', label: 'Archive', icon: Archive, count: stats.archived },
  ];

  const secondaryItems: {
    id: DashboardSection;
    label: string;
    icon: typeof Users;
    count?: number;
  }[] = [
    { id: 'recipients', label: 'Recipients', icon: Users, count: stats.recipients },
    { id: 'templates', label: 'Templates', icon: BookOpen, count: LETTER_TEMPLATES.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const selectSection = (next: DashboardSection) => {
    setSection(next);
    setMobileNavOpen(false);
    setQuery('');
  };

  const sectionLabel: Record<DashboardSection, string> = {
    all: 'All letters',
    drafts: 'Drafts',
    sealed: 'Sealed envelopes',
    favorites: 'Favorites',
    archived: 'Archive',
    recipients: 'Recipients',
    templates: 'Letter templates',
    settings: 'Settings',
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    onUpdateProfile({
      name: profileName.trim(),
      defaultSignature: profileSig.trim() || profileName.trim().split(' ')[0],
      defaultSalutation: profileSalutation.trim() || 'My dearest,',
    });
    setProfileFeedback('Preferences saved.');
    window.setTimeout(() => setProfileFeedback(''), 2500);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      author: user.name,
      letters,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dearly-letters-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file?: File) => {
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const list = Array.isArray(parsed) ? parsed : parsed.letters;
        if (!Array.isArray(list)) {
          setImportError('Invalid backup file format.');
          return;
        }
        const normalized: Letter[] = list
          .filter((item) => item && typeof item.body === 'string')
          .map((item, i) => ({
            id: `imp-${Date.now()}-${i}`,
            userId: user.id,
            title: String(item.title || 'Imported letter'),
            recipientName: String(item.recipientName || 'Someone special'),
            recipientRelationship: item.recipientRelationship ? String(item.recipientRelationship) : undefined,
            occasion: item.occasion || 'New Year',
            salutation: String(item.salutation || 'Dear,'),
            body: String(item.body || ''),
            closing: String(item.closing || 'Always,'),
            signature: String(item.signature || user.defaultSignature),
            postscript: item.postscript ? String(item.postscript) : undefined,
            paperTheme: (typeof item.paperTheme === 'string' &&
            Object.prototype.hasOwnProperty.call(PAPER_THEMES, item.paperTheme)
              ? item.paperTheme
              : 'cotton') as Letter['paperTheme'],
            fontStyle: (typeof item.fontStyle === 'string' &&
            Object.prototype.hasOwnProperty.call(LETTER_FONTS, item.fontStyle)
              ? item.fontStyle
              : 'serif') as Letter['fontStyle'],
            sealColor: (typeof item.sealColor === 'string' &&
            ['burgundy', 'navy', 'forest', 'gold', 'rose'].includes(item.sealColor)
              ? item.sealColor
              : 'gold') as Letter['sealColor'],
            sealInitial: String(item.sealInitial || item.recipientName?.[0] || 'D').slice(0, 1).toUpperCase(),
            status: item.status === 'sealed' || item.status === 'archived' ? item.status : 'draft',
            favorite: Boolean(item.favorite),
            ruledLines: Boolean(item.ruledLines),
            openOnDate: typeof item.openOnDate === 'string' ? item.openOnDate : undefined,
            sealedAt: typeof item.sealedAt === 'string' ? item.sealedAt : undefined,
            createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }));

        if (normalized.length === 0) {
          setImportError('No letters were found in that backup file.');
          return;
        }
        onImportLetters(normalized);
        setProfileFeedback(`Imported ${normalized.length} letter${normalized.length === 1 ? '' : 's'}.`);
        window.setTimeout(() => setProfileFeedback(''), 3000);
      } catch {
        setImportError('Could not read that JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-[#22304A]">
        <button
          type="button"
          onClick={() => selectSection('all')}
          className="font-serif text-2xl font-semibold tracking-wide text-[#F6E7C1] whitespace-nowrap"
        >
          Dearly
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-[#9AA8C4] hover:text-[#FAF6EC] rounded-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary CTA */}
      <div className="p-4">
        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            onCreateBlank();
          }}
          className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 text-sm font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Write a letter</span>
        </button>
      </div>

      {/* Nav Lists */}
      <nav className="flex-1 px-3 py-2 space-y-6 overflow-y-auto" aria-label="Dashboard navigation">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSection(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1A2640] text-[#FAF6EC] font-medium'
                    : 'text-[#9AA8C4] hover:text-[#FAF6EC] hover:bg-[#151F36]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-[#DFC079]' : 'text-[#7383A1]'}`}
                    strokeWidth={1.75}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span className="text-xs font-mono tabular-nums text-[#7E8CA8]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#22304A] space-y-0.5">
          {secondaryItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSection(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1A2640] text-[#FAF6EC] font-medium'
                    : 'text-[#9AA8C4] hover:text-[#FAF6EC] hover:bg-[#151F36]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-[#DFC079]' : 'text-[#7383A1]'}`}
                    strokeWidth={1.75}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span className="text-xs font-mono tabular-nums text-[#7E8CA8]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Vault Lock Footer */}
      <div className="p-4 border-t border-[#22304A]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#FAF6EC] truncate">{user.name}</p>
            <p className="text-xs text-[#8D9CB8] truncate">{`New Year ${upcomingYear}`}</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            title="Lock desk"
            aria-label="Lock desk"
            className="p-2 text-[#9AA8C4] hover:text-[#DFC079] hover:bg-[#1A2640] rounded-lg transition-colors shrink-0"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const isLetterListSection =
    section === 'all' ||
    section === 'drafts' ||
    section === 'sealed' ||
    section === 'favorites' ||
    section === 'archived';

  return (
    <div className="relative min-h-screen w-full flex ny-backdrop text-[#FAF6EC]">
      <NewYearAmbient />

      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden lg:block w-[252px] shrink-0 bg-[#0D1424]/92 backdrop-blur-xs border-r border-[#22304A] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex bg-black/60"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-[264px] max-w-[85vw] h-full bg-[#0D1424] border-r border-[#22304A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-8 bg-[#0D1424]/88 backdrop-blur-xs border-b border-[#22304A] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#9AA8C4] hover:text-[#FAF6EC] rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#8D9CB8] whitespace-nowrap shrink-0">
                Writing desk
              </span>
              <span className="hidden sm:inline text-[#324363]">/</span>
              <h1 className="font-medium text-[#FAF6EC] truncate whitespace-nowrap">
                {sectionLabel[section]}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCreateBlank()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New letter</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-8 space-y-8">
          {/* Welcome Editorial Hero on "All letters" */}
          {section === 'all' && (
            <section className="space-y-6">
              <div className="relative rounded-xl overflow-hidden border border-[#C8A252]/25 bg-[#0E1526] min-h-[208px] flex items-end">
                <ImageWithFallback
                  src={MEDIA_ASSETS.newYearBanner}
                  alt="Midnight navy and ivory envelopes with antique gold wax seal and winter evergreen sprig"
                  fallbackTitle="Happy New Year"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-[#0B1120]/88 via-[#0E1526]/58 to-[#0E1526]/18"
                  aria-hidden="true"
                />
                <div className="relative z-10 w-full p-6 sm:p-9 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-xl">
                    <p className="text-xs font-mono tabular-nums text-[#DFC079] mb-1.5">
                      {`Season of ${upcomingYear}`}
                    </p>
                    <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FAF6EC] leading-tight text-balance">
                      Who are you writing to before midnight?
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => selectSection('templates')}
                      className="px-4 py-2 text-xs font-medium text-[#FAF6EC] bg-[#0E1526]/65 hover:bg-[#1A2640]/85 backdrop-blur-xs border border-[#DFC079]/40 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Browse templates
                    </button>
                  </div>
                </div>
              </div>

              {/* Clean Hairline KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#24324D] bg-[#131C31]/90 rounded-xl overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-[#24324D]">
                {[
                  { label: 'Active letters', value: stats.total },
                  { label: 'Sealed envelopes', value: stats.sealed },
                  { label: 'Words written', value: stats.totalWords.toLocaleString() },
                  { label: 'Recipients', value: stats.recipients },
                ].map((metric, idx) => (
                  <div
                    key={metric.label}
                    className={`px-6 py-5 ${idx % 2 === 1 ? 'border-l lg:border-l-0 border-[#24324D]' : ''}`}
                  >
                    <p className="text-xs text-[#9AA8C4] mb-1">{metric.label}</p>
                    <p className="font-serif text-3xl font-semibold text-[#F6E7C1] tabular-nums leading-none">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* LETTERS COLLECTION VIEWS */}
          {isLetterListSection && (
            <section className="space-y-5">
              {/* Filter & View Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7E8CA8]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search title, recipient, or words…"
                    aria-label="Search letters"
                    className="w-full h-10 pl-9 pr-3 text-sm bg-[#131C31] border border-[#263552] rounded-lg text-[#FAF6EC] placeholder:text-[#7E8CA8] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
                  />
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    aria-label="Sort letters"
                    className="h-10 px-3 text-xs font-medium bg-[#131C31] border border-[#263552] rounded-lg text-[#FAF6EC] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
                  >
                    <option value="updated_desc">Recently updated</option>
                    <option value="updated_asc">Oldest first</option>
                    <option value="title_asc">Title A–Z</option>
                    <option value="words_desc">Longest first</option>
                  </select>

                  <div className="inline-flex p-1 bg-[#131C31] border border-[#263552] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="Grid view"
                      className={`p-1.5 rounded-md transition-colors ${
                        viewMode === 'grid'
                          ? 'bg-[#21304F] text-[#DFC079]'
                          : 'text-[#8D9CB8] hover:text-[#FAF6EC]'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label="List view"
                      className={`p-1.5 rounded-md transition-colors ${
                        viewMode === 'list'
                          ? 'bg-[#21304F] text-[#DFC079]'
                          : 'text-[#8D9CB8] hover:text-[#FAF6EC]'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Empty State */}
              {filteredLetters.length === 0 ? (
                <div className="bg-[#131C31]/90 border border-[#24324D] rounded-xl px-6 py-16 text-center">
                  <p className="font-serif text-2xl font-semibold text-[#FAF6EC] mb-2">
                    {query
                      ? 'No letters match your search.'
                      : section === 'all'
                        ? 'Your writing desk is quiet for now.'
                        : `No ${sectionLabel[section].toLowerCase()} yet.`}
                  </p>
                  <p className="text-sm text-[#9AA8C4] max-w-md mx-auto mb-6">
                    {query
                      ? 'Try searching a different recipient name, occasion, or phrase.'
                      : 'Begin with a fresh sheet of stationery whenever you are ready to write.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {query ? (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="px-4 py-2 text-sm font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1B2844] transition-colors"
                      >
                        Clear search
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCreateBlank()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] rounded-lg transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Write your first letter</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : viewMode === 'grid' ? (
                /* Editorial Grid View */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredLetters.map((letter) => {
                    const paper = PAPER_THEMES[letter.paperTheme] || PAPER_THEMES.cotton;
                    const words = countWords(letter.body);
                    const initial = (letter.sealInitial || letter.recipientName?.[0] || 'D')
                      .toUpperCase()
                      .slice(0, 1);
                    const snippet =
                      letter.body.trim().replace(/\s+/g, ' ').slice(0, 128) ||
                      'Blank page waiting for your words…';
                    const locked = isFutureDate(letter.openOnDate);

                    return (
                      <article
                        key={letter.id}
                        className="group bg-[#131C31]/86 backdrop-blur-[2px] border border-[#263552] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#C8A252]/65"
                      >
                        {/* Tactile Miniature Paper Preview Header */}
                        <button
                          type="button"
                          onClick={() =>
                            letter.status === 'sealed'
                              ? onPreviewLetter(letter)
                              : onEditLetter(letter)
                          }
                          className={`relative text-left p-5 border-b border-[#263552] ${
                            paper.isDark ? 'paper-grain-dark' : 'paper-grain'
                          }`}
                          style={{ backgroundColor: paper.bgHex }}
                        >
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <p
                              className="text-xs font-mono tabular-nums truncate"
                              style={{ color: paper.mutedHex }}
                            >
                              For {letter.recipientName || 'Someone special'}
                            </p>
                            <WaxSeal color={letter.sealColor} initial={initial} size="sm" />
                          </div>
                          <p
                            className="font-serif text-lg italic leading-snug line-clamp-2 min-h-[48px]"
                            style={{ color: paper.textHex }}
                          >
                            {snippet}
                            {letter.body.trim().length > 128 ? '…' : ''}
                          </p>
                        </button>

                        {/* Meta & Actions */}
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <button
                              type="button"
                              onClick={() =>
                                letter.status === 'sealed'
                                  ? onPreviewLetter(letter)
                                  : onEditLetter(letter)
                              }
                              className="text-left block w-full"
                            >
                              <h3 className="font-serif text-xl font-semibold text-[#FAF6EC] group-hover:text-[#DFC079] transition-colors leading-snug line-clamp-1">
                                {letter.title || 'Untitled letter'}
                              </h3>
                            </button>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9AA8C4]">
                              <span>
                                {letter.status === 'sealed'
                                  ? 'Sealed'
                                  : letter.status === 'archived'
                                    ? 'Archived'
                                    : 'Draft'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{letter.occasion}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{words} words</span>
                              {locked && letter.openOnDate && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1 text-[#DFC079]">
                                    <Lock className="w-3 h-3" />
                                    {formatShortDate(letter.openOnDate)}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-[#22304A] flex items-center justify-between gap-2">
                            <span className="text-xs font-mono tabular-nums text-[#8D9CB8]">
                              {formatShortDate(letter.updatedAt)}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onToggleFavorite(letter.id)}
                                title={letter.favorite ? 'Remove favorite' : 'Favorite'}
                                aria-label={letter.favorite ? 'Remove favorite' : 'Favorite'}
                                className={`p-1.5 rounded-md transition-colors ${
                                  letter.favorite
                                    ? 'text-[#DFC079] bg-[#DFC079]/15'
                                    : 'text-[#8D9CB8] hover:text-[#FAF6EC] hover:bg-[#1E2B46]'
                                }`}
                              >
                                <Star className={`w-3.5 h-3.5 ${letter.favorite ? 'fill-current' : ''}`} />
                              </button>
                              <button
                                type="button"
                                onClick={() => onPreviewLetter(letter)}
                                title="Open envelope preview"
                                aria-label="Open envelope preview"
                                className="p-1.5 text-[#8D9CB8] hover:text-[#FAF6EC] hover:bg-[#1E2B46] rounded-md transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadLetterAsHtml(letter)}
                                title="Export keepsake HTML"
                                aria-label="Export keepsake HTML"
                                className="p-1.5 text-[#8D9CB8] hover:text-[#FAF6EC] hover:bg-[#1E2B46] rounded-md transition-colors"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleArchive(letter.id)}
                                title={letter.status === 'archived' ? 'Restore from archive' : 'Archive'}
                                aria-label={letter.status === 'archived' ? 'Restore from archive' : 'Archive'}
                                className="p-1.5 text-[#8D9CB8] hover:text-[#FAF6EC] hover:bg-[#1E2B46] rounded-md transition-colors"
                              >
                                {letter.status === 'archived' ? (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                ) : (
                                  <Archive className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onRequestDelete(letter)}
                                title="Delete letter"
                                aria-label="Delete letter"
                                className="p-1.5 text-[#8D9CB8] hover:text-[#FCA5A5] hover:bg-[#451A1E]/60 rounded-md transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                /* Index Table View */
                <div className="bg-[#131C31]/95 border border-[#263552] rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[680px]">
                    <thead>
                      <tr className="border-b border-[#24324D] text-xs font-medium text-[#9AA8C4]">
                        <th className="py-3 px-4">Letter</th>
                        <th className="py-3 px-4">Recipient</th>
                        <th className="py-3 px-4">Occasion</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Words</th>
                        <th className="py-3 px-4 text-right">Updated</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E2B46] text-sm">
                      {filteredLetters.map((letter) => {
                        const words = countWords(letter.body);
                        return (
                          <tr
                            key={letter.id}
                            className="hover:bg-[#19243D] transition-colors"
                          >
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => onEditLetter(letter)}
                                className="font-medium text-[#FAF6EC] hover:text-[#DFC079] text-left truncate max-w-[240px] block"
                              >
                                {letter.title || 'Untitled letter'}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-[#B8C2D8]">
                              {letter.recipientName || 'Someone special'}
                            </td>
                            <td className="py-3 px-4 text-[#9AA8C4] text-xs">
                              {letter.occasion}
                            </td>
                            <td className="py-3 px-4 text-xs">
                              <span
                                className={
                                  letter.status === 'sealed'
                                    ? 'text-[#DFC079] font-medium'
                                    : 'text-[#9AA8C4]'
                                }
                              >
                                {letter.status === 'sealed'
                                  ? 'Sealed'
                                  : letter.status === 'archived'
                                    ? 'Archived'
                                    : 'Draft'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-xs text-[#B8C2D8] tabular-nums">
                              {words}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-xs text-[#8D9CB8] tabular-nums whitespace-nowrap">
                              {formatShortDate(letter.updatedAt)}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onPreviewLetter(letter)}
                                  aria-label="Preview envelope"
                                  className="p-1.5 text-[#8D9CB8] hover:text-[#FAF6EC] rounded-md hover:bg-[#22304E]"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onEditLetter(letter)}
                                  aria-label="Edit letter"
                                  className="p-1.5 text-[#8D9CB8] hover:text-[#FAF6EC] rounded-md hover:bg-[#22304E]"
                                >
                                  <PenLine className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRequestDelete(letter)}
                                  aria-label="Delete letter"
                                  className="p-1.5 text-[#8D9CB8] hover:text-[#FCA5A5] rounded-md hover:bg-[#451A1E]/60"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* RECIPIENTS DIRECTORY */}
          {section === 'recipients' && (
            <section className="space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-[#FAF6EC]">
                  People you write to
                </h2>
                <p className="text-sm text-[#9AA8C4] mt-1">
                  Every letter you address automatically organizes here.
                </p>
              </div>

              {recipientSummaries.length === 0 ? (
                <div className="bg-[#131C31]/90 border border-[#24324D] rounded-xl px-6 py-16 text-center">
                  <p className="font-serif text-2xl font-semibold text-[#FAF6EC] mb-2">
                    No recipients yet.
                  </p>
                  <p className="text-sm text-[#9AA8C4] mb-6">
                    Start a letter and enter someone’s name to build your keepsake address book.
                  </p>
                  <button
                    type="button"
                    onClick={() => onCreateBlank()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Write a letter</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {recipientSummaries.map((person) => (
                    <div
                      key={person.key}
                      className="bg-[#131C31]/95 border border-[#263552] rounded-xl p-6 flex flex-col justify-between gap-5"
                    >
                      <div className="flex items-start gap-4">
                        <WaxSeal
                          color="gold"
                          initial={person.name[0] || 'D'}
                          size="md"
                        />
                        <div className="min-w-0">
                          <h3 className="font-serif text-2xl font-semibold text-[#FAF6EC] truncate leading-tight">
                            {person.name}
                          </h3>
                          <p className="text-xs text-[#9AA8C4] mt-0.5">
                            {person.relationship || 'Special person'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#B8C2D8] font-mono tabular-nums pt-4 border-t border-[#22304A]">
                        <span>{person.total} letter{person.total === 1 ? '' : 's'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{person.sealed} sealed</span>
                        <span aria-hidden="true">·</span>
                        <span>{person.words} words</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onCreateBlank(person.name, person.relationship)}
                        className="w-full py-2 px-4 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#DFC079] hover:text-[#0E1526] hover:border-[#DFC079] transition-colors whitespace-nowrap"
                      >
                        Write to {person.name.split(' ')[0]}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TEMPLATES GALLERY */}
          {section === 'templates' && (
            <section className="space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-[#FAF6EC]">
                  Thoughtful starting points
                </h2>
                <p className="text-sm text-[#9AA8C4] mt-1">
                  Choose a gentle opening and rewrite every line in your own voice.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {LETTER_TEMPLATES.map((tpl) => {
                  const paper = PAPER_THEMES[tpl.paperTheme];
                  const words = countWords(tpl.body);
                  return (
                    <article
                      key={tpl.id}
                      className="bg-[#131C31]/95 border border-[#263552] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#C8A252]/55 transition-colors"
                    >
                      {tpl.image ? (
                        <div className="relative h-44 bg-[#0E1526] overflow-hidden border-b border-[#263552]">
                          <ImageWithFallback
                            src={tpl.image}
                            alt={tpl.title}
                            fallbackTitle={tpl.occasion}
                            className="w-full h-full object-cover object-center"
                          />
                        </div>
                      ) : (
                        <div
                          className={`h-44 p-5 border-b border-[#263552] flex flex-col justify-between ${
                            paper.isDark ? 'paper-grain-dark' : 'paper-grain'
                          }`}
                          style={{ backgroundColor: paper.bgHex, color: paper.textHex }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono" style={{ color: paper.mutedHex }}>
                              {paper.label}
                            </span>
                            <WaxSeal color={tpl.sealColor} initial={tpl.occasion[0]} size="sm" />
                          </div>
                          <p className="font-serif italic text-xl leading-snug line-clamp-3">
                            “{tpl.body.split('\n')[0]}”
                          </p>
                        </div>
                      )}

                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="text-xs text-[#DFC079] mb-1.5 flex items-center gap-2">
                            <span>{tpl.occasion}</span>
                            <span aria-hidden="true" className="text-[#4B5E80]">·</span>
                            <span className="text-[#9AA8C4]">{readingMinutes(words)}</span>
                          </div>
                          <h3 className="font-serif text-xl font-semibold text-[#FAF6EC] mb-1.5">
                            {tpl.title}
                          </h3>
                          <p className="text-sm text-[#9AA8C4] leading-relaxed">
                            {tpl.summary}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onUseTemplate(tpl)}
                          className="w-full py-2 px-4 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#DFC079] hover:text-[#0E1526] hover:border-[#DFC079] transition-colors whitespace-nowrap"
                        >
                          Use this template
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* SETTINGS */}
          {section === 'settings' && (
            <section className="max-w-2xl space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-[#FAF6EC]">
                  Stationery defaults
                </h2>
                <p className="text-sm text-[#9AA8C4] mt-1">
                  Update your signature preferences and local backups.
                </p>
              </div>

              {/* Stationery Defaults */}
              <form
                onSubmit={handleSaveProfile}
                className="bg-[#131C31]/95 border border-[#263552] rounded-xl p-6 space-y-4"
              >
                <h3 className="font-serif text-xl font-semibold text-[#FAF6EC]">
                  Stationery defaults
                </h3>
                <div>
                  <label htmlFor="set-name" className="block text-xs font-medium text-[#E5E9F2] mb-1.5">
                    Display name
                  </label>
                  <input
                    id="set-name"
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-[#0E1526] border border-[#2C3A57] rounded-lg text-[#FAF6EC] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="set-salutation" className="block text-xs font-medium text-[#E5E9F2] mb-1.5">
                      Default salutation
                    </label>
                    <input
                      id="set-salutation"
                      type="text"
                      value={profileSalutation}
                      onChange={(e) => setProfileSalutation(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-[#0E1526] border border-[#2C3A57] rounded-lg text-[#FAF6EC] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-signature" className="block text-xs font-medium text-[#E5E9F2] mb-1.5">
                      Default signature
                    </label>
                    <input
                      id="set-signature"
                      type="text"
                      value={profileSig}
                      onChange={(e) => setProfileSig(e.target.value)}
                      className="w-full h-10 px-3 font-serif italic text-lg bg-[#0E1526] border border-[#2C3A57] rounded-lg text-[#FAF6EC] focus:outline-none focus:ring-2 focus:ring-[#DFC079]/35 focus:border-[#DFC079]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-4">
                  <span className="text-xs text-[#DFC079]">{profileFeedback}</span>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-[#0E1526] bg-[#DFC079] hover:bg-[#EBD193] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Save preferences
                  </button>
                </div>
              </form>

              {/* Local Archive Backup */}
              <div className="bg-[#131C31]/95 border border-[#263552] rounded-xl p-6 space-y-4">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#FAF6EC]">
                    Local storage &amp; backups
                  </h3>
                  <p className="text-sm text-[#9AA8C4] mt-1">
                    Your letters live privately in this browser. Export a JSON backup anytime to move them elsewhere.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1E2B46] transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export all letters (JSON)</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => {
                      handleImportFile(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FAF6EC] border border-[#2E3F60] rounded-lg hover:bg-[#1E2B46] transition-colors whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Import backup</span>
                  </button>
                </div>

                {importError && (
                  <p className="text-xs text-[#FCA5A5]" role="alert">
                    {importError}
                  </p>
                )}

                <div className="pt-4 border-t border-[#22304A] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onRequestClearAll}
                    className="text-xs font-medium text-[#FCA5A5] hover:underline"
                  >
                    Delete all letters on this device
                  </button>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8C2D8] hover:text-[#DFC079]"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock desk</span>
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
