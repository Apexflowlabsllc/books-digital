/* Affiliate referral capture for Apex Publishing.
 *
 * A visitor who lands anywhere with ?ref=APEX-XXXXXX keeps that code for
 * 30 days (localStorage + a first-party cookie, so it survives storage being
 * blocked or cleared on one side). PriceSelector sends it as `ref` to the
 * hub's /api/v1/books/checkout, which stamps metadata.affiliate_code on the
 * Stripe session; the hub's webhook credits the affiliate on payment, and
 * its commission engine never pays on a sale that loses money.
 *
 * Code format matches the hub's apex_affiliates codes and the Apex Digital
 * store: APEX- plus 6 characters from an unambiguous alphabet. */

const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const CODE_RE = new RegExp(`^APEX-[${CODE_ALPHABET}]{6}$`);

const STORAGE_KEY = 'ax-referral-v1';
const COOKIE_NAME = 'apex_aff';
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

type StoredReferral = { code: string; capturedAt: number };

export function normalizeReferralCode(code: unknown): string | null {
  if (typeof code !== 'string') return null;
  const c = code.trim().toUpperCase();
  return CODE_RE.test(c) ? c : null;
}

function readCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const hit = document.cookie.split('; ').find((p) => p.startsWith(`${COOKIE_NAME}=`));
  if (!hit) return null;
  try {
    return normalizeReferralCode(decodeURIComponent(hit.slice(COOKIE_NAME.length + 1)));
  } catch {
    return null;
  }
}

function writeCookie(code: string) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(code)}; Path=/; Max-Age=${TTL_MS / 1000}; SameSite=Lax${secure}`;
}

export function captureReferralCode(raw: unknown): string | null {
  const code = normalizeReferralCode(raw);
  if (!code || typeof window === 'undefined') return null;
  try {
    const payload: StoredReferral = { code, capturedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* storage blocked: the cookie still carries it */
  }
  try {
    writeCookie(code);
  } catch {
    /* ignore */
  }
  return code;
}

export function getStoredReferralCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredReferral;
      const code = normalizeReferralCode(parsed?.code);
      if (code && Date.now() - parsed.capturedAt <= TTL_MS) return code;
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    /* fall through to the cookie */
  }
  return readCookie();
}
