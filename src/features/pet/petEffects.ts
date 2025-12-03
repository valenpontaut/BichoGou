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
export function computeMoodFromStats(state: PetState): PetMood {
  const isMad = (
    (((state.happiness < 20) ? 1 : 0)
    + ((state.satiety < 20) ? 1 : 0)
    + ((state.energy < 20) ? 1 : 0)) > 1
  );

  if (isMad) return 'mad';
  
  const minValue = Math.min(state.happiness, state.energy, state.satiety);
  
  if (minValue > 60) {
    const maxValue = Math.max(state.happiness, state.energy, state.satiety);
    const highestStat = (
      maxValue == state.energy ? 'energy' :
      maxValue == state.satiety ? 'satiety' : 
      'happiness'
    )
    
    if (maxValue < 80) {
      return 'neutral';
    }

    switch (highestStat) {
      case 'energy': return 'excited';
      case 'satiety': return 'full';
      case 'happiness': return 'happy';
    }
  }
  
  const lowestStat = (
    minValue == state.energy ? 'energy' :
    minValue == state.satiety ? 'satiety' : 
    'happiness'
  )

  switch (lowestStat) {
    case 'energy': return 'bored';
    case 'satiety': return 'hungry';
    case 'happiness': return 'sad';
  }
}

export default {
  applyDecayToStats,
  computeEffectFromCategories,
  applyExperienceEffectsToPet,
  DEFAULT_DECAY_RATES,
  CATEGORY_EFFECTS,
  COMBINATION_EFFECTS,
};
