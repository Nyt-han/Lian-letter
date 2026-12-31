import { Letter, UserProfile } from '../types';

const VAULT_PROFILE_KEY = 'dearly_vault_profile_v3';
const VAULT_SESSION_KEY = 'dearly_vault_unlocked_v3';
const LETTERS_PREFIX = 'dearly_letters_v3_';
const LEGACY_KEYS = [
  'dearly_letters_v1_vault-local',
  'dearly_letters_v2_vault-local',
  'dearly_vault_password_v2',
  'dearly_vault_unlocked_v2',
  'dearly_vault_profile_v2',
];
const VAULT_USER_ID = 'vault-local';

export const VAULT_HINT_TEXT = 'A name not written and supposed to be named to me';

const FIXED_PASSWORD_NORMALIZED = 'liam';

export const BLAIRE_NEW_YEAR_LETTER_BODY = `Surpriseee! As the year comes to an end, I decided to write a letter just for you. Blaire, you are someone who unexpectedly came into my life this year. Although we were already friends back then, getting to know you more has truly been a beautiful surprise and a chance worth cherishing. You made my year special simply by being part of it.

At first, you were still trying to figure out how I felt about you until I finally confessed. After that moment, things between us began to change. We started hanging out, going on dates, and trying new things together. We went on coffee shop dates, and it turned out that we had something in common — matcha. We also had many dates at Bean Vibes and Alta Grounds, which were both first-time experiences for us. It was also the first time I held your hair. We had dates at Riverside, several fast-food chains, and, of course, at home.

During those moments, everything was truly worth cherishing: our giggles, our deep conversations, our curiosities, and our enjoyment. We also gave each other gifts on our birthdays. To be honest, during my special moment, you created a special place in my heart that I will never forget.

Of course, our SM dates, our first time trying a photo booth together, our very own arcade date, and riding a bus home together were also memorable. Our sunset dates and night walk at Mushroom were memorable as well, along with the first time I approached you more at ABE Night. And, of course, there was the everyday date we had that lasted five days — lunch at the house with my mother, movie marathons, heart-to-heart conversations, our second date at SM, where we bought my new glasses, sketching together, and our emotional moments.

Indeed, you made my year special, Blaire. We have witnessed each other’s weaknesses, preferences, vulnerabilities, thoughts, and who we are as a whole. This is just the beginning. As we said, we will figure it out together.`;

export function buildSpecialLetter(userId: string): Letter {
  const letterDate = '2026-12-31';
  return {
    id: 'ltr-blaire-new-year',
    userId,
    title: 'For Blaire, as the year ends',
    recipientName: 'Blaire',
    recipientRelationship: 'Someone special',
    occasion: 'New Year',
    salutation: 'My dearest Blaire,',
    body: BLAIRE_NEW_YEAR_LETTER_BODY,
    closing: 'Happy New Year,',
    signature: 'Always yours',
    paperTheme: 'parchment',
    fontStyle: 'serif',
    sealColor: 'gold',
    sealInitial: 'B',
    status: 'sealed',
    favorite: true,
    ruledLines: false,
    sealedAt: letterDate,
    createdAt: letterDate,
    updatedAt: letterDate,
  };
}

function cleanupLegacyStorage(): void {
  try {
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

function readOrCreateProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(VAULT_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.id === 'string') {
        return parsed;
      }
    }
  } catch {
    // fall through
  }
  const profile: UserProfile = {
    id: VAULT_USER_ID,
    name: 'Blaire',
    defaultSignature: 'Always yours',
    defaultSalutation: 'My dearest Blaire,',
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(VAULT_PROFILE_KEY, JSON.stringify(profile));
  return profile;
}

export function getActiveUser(): UserProfile | null {
  try {
    cleanupLegacyStorage();
    const unlocked = localStorage.getItem(VAULT_SESSION_KEY) === 'true';
    if (!unlocked) return null;
    return readOrCreateProfile();
  } catch {
    return null;
  }
}

export async function unlockWithPassword(
  password: string
): Promise<{ user?: UserProfile; error?: string }> {
  const normalized = password.trim().toLowerCase();
  if (!normalized) {
    return { error: 'Please enter the password.' };
  }
  if (normalized !== FIXED_PASSWORD_NORMALIZED) {
    return { error: 'That password does not match. Tap Hint if you need a clue.' };
  }
  cleanupLegacyStorage();
  localStorage.setItem(VAULT_SESSION_KEY, 'true');
  return { user: readOrCreateProfile() };
}

export function signOutAccount(): void {
  localStorage.removeItem(VAULT_SESSION_KEY);
}

export function updateProfile(
  _userId: string,
  updates: Partial<Pick<UserProfile, 'name' | 'defaultSignature' | 'defaultSalutation'>>
): UserProfile {
  const current = readOrCreateProfile();
  const next: UserProfile = { ...current, ...updates };
  localStorage.setItem(VAULT_PROFILE_KEY, JSON.stringify(next));
  return next;
}

export function loadLetters(userId: string): Letter[] {
  try {
    cleanupLegacyStorage();
    const raw = localStorage.getItem(LETTERS_PREFIX + userId);
    if (!raw) {
      const initial = [buildSpecialLetter(userId)];
      localStorage.setItem(LETTERS_PREFIX + userId, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [buildSpecialLetter(userId)];
  }
}

export function saveLetters(userId: string, letters: Letter[]): void {
  localStorage.setItem(LETTERS_PREFIX + userId, JSON.stringify(letters));
}

export function clearUserLetters(userId: string): void {
  cleanupLegacyStorage();
  localStorage.removeItem(LETTERS_PREFIX + userId);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function readingMinutes(words: number): string {
  if (words === 0) return '0 min read';
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

export function formatShortDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateLong(iso?: string): string {
  if (!iso) return '';
  const d = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function isFutureDate(dateStr?: string): boolean {
  if (!dateStr) return false;
  const today = new Date().toISOString().slice(0, 10);
  return dateStr > today;
}

export function daysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  const diff = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}
