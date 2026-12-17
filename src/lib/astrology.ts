export type DivinationMethod = 'tarot' | 'lenormand' | 'runes' | 'iching';

export interface UserProfile {
  nickname: string;
  birthDate: string;
  birthTime: string;
  preferredMethod: DivinationMethod;
}

export interface ZodiacInfo {
  id: string;
  name: string;
  zhName: string;
  symbol: string;
  element: string;
  zhElement: string;
}

export const PROFILE_STORAGE_KEY = 'arcana_orbit_profile';

export const DEFAULT_PROFILE: UserProfile = {
  nickname: '',
  birthDate: '',
  birthTime: '',
  preferredMethod: 'tarot',
};

const ZODIAC_TABLE: Array<{
  id: string;
  name: string;
  zhName: string;
  symbol: string;
  element: string;
  zhElement: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}> = [
  { id: 'capricorn', name: 'Capricorn', zhName: '摩羯座', symbol: '♑', element: 'Earth', zhElement: '土象', startMonth: 12, startDay: 22, endMonth: 1, endDay: 19 },
  { id: 'aquarius', name: 'Aquarius', zhName: '水瓶座', symbol: '♒', element: 'Air', zhElement: '风象', startMonth: 1, startDay: 20, endMonth: 2, endDay: 18 },
  { id: 'pisces', name: 'Pisces', zhName: '双鱼座', symbol: '♓', element: 'Water', zhElement: '水象', startMonth: 2, startDay: 19, endMonth: 3, endDay: 20 },
  { id: 'aries', name: 'Aries', zhName: '白羊座', symbol: '♈', element: 'Fire', zhElement: '火象', startMonth: 3, startDay: 21, endMonth: 4, endDay: 19 },
  { id: 'taurus', name: 'Taurus', zhName: '金牛座', symbol: '♉', element: 'Earth', zhElement: '土象', startMonth: 4, startDay: 20, endMonth: 5, endDay: 20 },
  { id: 'gemini', name: 'Gemini', zhName: '双子座', symbol: '♊', element: 'Air', zhElement: '风象', startMonth: 5, startDay: 21, endMonth: 6, endDay: 21 },
  { id: 'cancer', name: 'Cancer', zhName: '巨蟹座', symbol: '♋', element: 'Water', zhElement: '水象', startMonth: 6, startDay: 22, endMonth: 7, endDay: 22 },
  { id: 'leo', name: 'Leo', zhName: '狮子座', symbol: '♌', element: 'Fire', zhElement: '火象', startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 },
  { id: 'virgo', name: 'Virgo', zhName: '处女座', symbol: '♍', element: 'Earth', zhElement: '土象', startMonth: 8, startDay: 23, endMonth: 9, endDay: 22 },
  { id: 'libra', name: 'Libra', zhName: '天秤座', symbol: '♎', element: 'Air', zhElement: '风象', startMonth: 9, startDay: 23, endMonth: 10, endDay: 23 },
  { id: 'scorpio', name: 'Scorpio', zhName: '天蝎座', symbol: '♏', element: 'Water', zhElement: '水象', startMonth: 10, startDay: 24, endMonth: 11, endDay: 22 },
  { id: 'sagittarius', name: 'Sagittarius', zhName: '射手座', symbol: '♐', element: 'Fire', zhElement: '火象', startMonth: 11, startDay: 23, endMonth: 12, endDay: 21 },
];

/**
 * Pure client-side Western Zodiac sign calculation from YYYY-MM-DD birth date.
 */
export function calculateZodiacSign(birthDate: string): ZodiacInfo | null {
  if (!birthDate) return null;
  const parts = birthDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;

  const [, month, day] = parts;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const match = ZODIAC_TABLE.find((sign) => {
    if (sign.startMonth === 12 && sign.endMonth === 1) {
      return (month === 12 && day >= sign.startDay) || (month === 1 && day <= sign.endDay);
    }
    return (
      (month === sign.startMonth && day >= sign.startDay) ||
      (month === sign.endMonth && day <= sign.endDay)
    );
  });

  if (!match) return null;

  return {
    id: match.id,
    name: match.name,
    zhName: match.zhName,
    symbol: match.symbol,
    element: match.element,
    zhElement: match.zhElement,
  };
}

function isValidMethod(value: unknown): value is DivinationMethod {
  return value === 'tarot' || value === 'lenormand' || value === 'runes' || value === 'iching';
}

/**
 * Read user profile strictly from browser localStorage (call only inside useEffect / client handlers).
 */
export function loadLocalProfile(): UserProfile {
  if (typeof window === 'undefined') return { ...DEFAULT_PROFILE };
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
      birthDate: typeof parsed.birthDate === 'string' ? parsed.birthDate : '',
      birthTime: typeof parsed.birthTime === 'string' ? parsed.birthTime : '',
      preferredMethod: isValidMethod(parsed.preferredMethod) ? parsed.preferredMethod : 'tarot',
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

/**
 * Persist user profile strictly in browser localStorage.
 */
export function saveLocalProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

/**
 * Wipe user profile from browser localStorage.
 */
export function clearLocalProfile(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PROFILE_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
}
