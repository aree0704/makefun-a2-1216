// Best stars per chapter, remembered in localStorage when the browser allows it.

const KEY = 'twinlight-tides-best-v1';

export function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

export function saveBest(best, sceneId, stars) {
  if ((best[sceneId] ?? 0) >= stars) return best;
  const next = { ...best, [sceneId]: stars };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or storage disabled: keep the stars for this session only.
  }
  return next;
}
