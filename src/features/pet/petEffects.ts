import { PetState, PetMood } from './types/pet.types';

export type PetStats = {
  hambre: number;
  energia: number;
  diversion: number;
  [k: string]: number;
};

export type PetRecord = {
  stats?: Partial<PetStats>;
  xp?: number;
  updatedAt?: string;
  [k: string]: any;
};

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

// Decay rates expressed as units per hour (negative values decrease over time).
export const DEFAULT_DECAY_RATES: PetStats = {
  hambre: -1,      // hambre decreases slowly
  energia: -2,     // energia drains faster
  diversion: -1,   // diversion decreases slowly
};

// Effects provided by each category. Values are additive and applied after decay.
export const CATEGORY_EFFECTS: Record<string, Partial<PetStats>> = {
  Gastronomía: { hambre: 20, energia: 10 },
  Deporte: { energia: 15, diversion: 10 },
  Entretenimiento: { diversion: 20 },
  Social: { diversion: 10 },
  Naturaleza: { energia: 12, diversion: 8 },
};

// Special combination rules (applied after single-category sums).
// Keys are comma-separated sorted category names.
export const COMBINATION_EFFECTS: Record<string, Partial<PetStats>> = {
  // Gastronomía + Social adds extra diversion
  'Gastronomía,Social': { diversion: 8 },
};

// Apply time-based decay to a stats object given last update timestamp.
export function applyDecayToStats(stats: Partial<PetStats> | undefined, lastUpdatedIso?: string, nowIso?: string, rates: Partial<PetStats> = DEFAULT_DECAY_RATES): PetStats {
  const now = nowIso ? new Date(nowIso).getTime() : Date.now();
  const last = lastUpdatedIso ? new Date(lastUpdatedIso).getTime() : now;
  const hours = Math.max(0, (now - last) / (1000 * 60 * 60));

  const base: PetStats = {
    hambre: 100,
    energia: 100,
    diversion: 100,
  };

  const input = { ...base, ...(stats ?? {}) } as PetStats;

  const out: PetStats = {
    hambre: clamp(input.hambre + (rates.hambre ?? 0) * hours),
    energia: clamp(input.energia + (rates.energia ?? 0) * hours),
    diversion: clamp(input.diversion + (rates.diversion ?? 0) * hours),
  };

  return out;
}

// Compute additive effect (delta) coming from a list of categories.
export function computeEffectFromCategories(categories: string[] = []): PetStats {
  const delta: PetStats = { hambre: 0, energia: 0, diversion: 0 };
  const normalized = (categories || []).map((c) => String(c).trim()).filter(Boolean);
  for (const c of normalized) {
    const eff = CATEGORY_EFFECTS[c];
    if (!eff) continue;
    if (typeof eff.hambre === 'number') delta.hambre += eff.hambre;
    if (typeof eff.energia === 'number') delta.energia += eff.energia;
    if (typeof eff.diversion === 'number') delta.diversion += eff.diversion;
  }

  // Check combinations: build sorted key
  if (normalized.length > 1) {
    const key = [...normalized].sort().join(',');
    const comb = COMBINATION_EFFECTS[key];
    if (comb) {
      if (typeof comb.hambre === 'number') delta.hambre += comb.hambre;
      if (typeof comb.energia === 'number') delta.energia += comb.energia;
      if (typeof comb.diversion === 'number') delta.diversion += comb.diversion;
    }
  }

  // Round/ensure numeric
  delta.hambre = Math.round(delta.hambre);
  delta.energia = Math.round(delta.energia);
  delta.diversion = Math.round(delta.diversion);

  return delta;
}

// Apply both decay and category effects to a PetRecord and return updated pet + the delta applied.
export function applyExperienceEffectsToPet(pet: PetRecord, categories: string[] = [], nowIso?: string) {
  const now = nowIso ?? new Date().toISOString();
  // Support both shapes: pet.stats (new) or flat fields (satiety/energy/happiness) from older records.
  const sourceStats = (pet && (pet as any).stats)
    ? (pet as any).stats
    : {
        hambre: typeof (pet as any).satiety === 'number' ? (pet as any).satiety : undefined,
        energia: typeof (pet as any).energy === 'number' ? (pet as any).energy : undefined,
        diversion: typeof (pet as any).happiness === 'number' ? (pet as any).happiness : undefined,
      };

  const decayed = applyDecayToStats(sourceStats as any, (pet as any).updatedAt, now, DEFAULT_DECAY_RATES);
  const delta = computeEffectFromCategories(categories);

  const updated: PetRecord = { ...pet };
  // Always write back a `stats` object as the canonical new shape.
  updated.stats = {
    hambre: clamp((decayed.hambre ?? 0) + (delta.hambre ?? 0)),
    energia: clamp((decayed.energia ?? 0) + (delta.energia ?? 0)),
    diversion: clamp((decayed.diversion ?? 0) + (delta.diversion ?? 0)),
  };
  updated.updatedAt = now;

  // Do NOT set/return xp inside pet here. XP should be stored at root `users/{uid}.xp` to avoid duplication.
  if ((updated as any).xp) delete (updated as any).xp;

  return { updatedPet: updated, delta };
}

// Derive a unified PetMood from either a PetState (english keys) or PetStats (spanish keys).
export function computeMoodFromStats(stats?: Partial<PetState> | Partial<PetStats>): PetMood {
  if (!stats) return 'neutral';

  // Normalize to english keys
  const happiness = typeof (stats as any).happiness === 'number' ? (stats as any).happiness : typeof (stats as any).diversion === 'number' ? (stats as any).diversion : 100;
  const energy = typeof (stats as any).energy === 'number' ? (stats as any).energy : typeof (stats as any).energia === 'number' ? (stats as any).energia : 100;
  const satiety = typeof (stats as any).satiety === 'number' ? (stats as any).satiety : typeof (stats as any).hambre === 'number' ? (stats as any).hambre : 100;

  const vals = { happiness, energy, satiety };
  // If at least two stats are very low -> angry
  const lowCount = [happiness, energy, satiety].filter(v => v < 20).length;
  if (lowCount >= 2) return 'angry';

  const minValue = Math.min(happiness, energy, satiety);
  const maxValue = Math.max(happiness, energy, satiety);

  if (minValue > 60) {
    if (maxValue >= 80) return 'happy';
    return 'neutral';
  }

  // If not high and not critical multi-low, pick lowest stat's mood
  if (minValue === energy) return 'bored';
  if (minValue === satiety) return 'hungry';
  if (minValue === happiness) return 'angry';

  return 'neutral';
}

export default {
  applyDecayToStats,
  computeEffectFromCategories,
  applyExperienceEffectsToPet,
  DEFAULT_DECAY_RATES,
  CATEGORY_EFFECTS,
  COMBINATION_EFFECTS,
};
