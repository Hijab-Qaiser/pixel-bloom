// Stage hearts: each Stages attempt costs one. Hearts refill one at a time
// every 30 minutes up to five. Daily and Endless never use hearts.

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 30 * 60 * 1000;

export type Stamina = {
  hearts: number;
  /**
   * When the heart currently refilling started (ms since epoch). Only
   * meaningful while hearts are below the maximum.
   */
  regenFrom: number;
};

export const fullStamina = (): Stamina => ({ hearts: MAX_HEARTS, regenFrom: 0 });

/** Applies any refills earned by `now`. */
export const settleStamina = (stamina: Stamina, now: number): Stamina => {
  if (stamina.hearts >= MAX_HEARTS) return { hearts: MAX_HEARTS, regenFrom: now };
  const elapsed = Math.max(0, now - stamina.regenFrom);
  const gained = Math.floor(elapsed / HEART_REGEN_MS);
  const hearts = Math.min(MAX_HEARTS, stamina.hearts + gained);
  return hearts >= MAX_HEARTS
    ? { hearts: MAX_HEARTS, regenFrom: now }
    : { hearts, regenFrom: stamina.regenFrom + gained * HEART_REGEN_MS };
};

/** When the next heart arrives, or null when hearts are full. */
export const nextHeartAt = (stamina: Stamina, now: number): number | null => {
  const settled = settleStamina(stamina, now);
  return settled.hearts >= MAX_HEARTS ? null : settled.regenFrom + HEART_REGEN_MS;
};

/** Spends one heart; null when none are left. */
export const spendHeart = (stamina: Stamina, now: number): Stamina | null => {
  const settled = settleStamina(stamina, now);
  if (settled.hearts <= 0) return null;
  // Leaving a full bar starts the refill clock now.
  return { hearts: settled.hearts - 1, regenFrom: settled.hearts >= MAX_HEARTS ? now : settled.regenFrom };
};

/** Adds hearts from an item, capped at the maximum. */
export const addHearts = (stamina: Stamina, amount: number, now: number): Stamina => {
  const settled = settleStamina(stamina, now);
  const hearts = Math.min(MAX_HEARTS, settled.hearts + Math.max(0, Math.floor(amount)));
  return hearts >= MAX_HEARTS ? { hearts, regenFrom: now } : { hearts, regenFrom: settled.regenFrom };
};

/** Rebuilds stamina from stored JSON. */
export const parseStamina = (raw: unknown): Stamina => {
  if (typeof raw !== 'object' || raw === null || !('hearts' in raw) || !('regenFrom' in raw)) return fullStamina();
  const { hearts, regenFrom } = raw;
  if (typeof hearts !== 'number' || !Number.isFinite(hearts) || typeof regenFrom !== 'number' || !Number.isFinite(regenFrom)) {
    return fullStamina();
  }
  return { hearts: Math.min(MAX_HEARTS, Math.max(0, Math.floor(hearts))), regenFrom: Math.max(0, regenFrom) };
};
