import { SCENARIOS } from '@assets/scenarios';
import { storage, StorageKeys, getString } from '@/constants/storage';

/**
 * 简单的字符串 hash,用于将日期映射到一个稳定数字。
 */
function hashDate(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash << 5) - hash + dateKey.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getRecentIds(): string[] {
  const raw = storage.getString(StorageKeys.recentScenarioIds);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * 同一天内固定推荐一个;跨天则换。
 * 7 天内已学习过的优先排除,保证多样性。
 */
export function getDailyPickId(date: Date = new Date()): string {
  const dateKey = formatDate(date);

  const cachedDate = getString(StorageKeys.dailyPickDate);
  const cachedId = getString(StorageKeys.dailyPickId);
  if (cachedDate === dateKey && cachedId) {
    return cachedId;
  }

  const recent = getRecentIds();
  const candidates = SCENARIOS.filter((s) => !recent.includes(s.id));
  const pool = candidates.length > 0 ? candidates : SCENARIOS;

  const seed = hashDate(dateKey);
  const picked = pool[seed % pool.length];

  storage.set(StorageKeys.dailyPickDate, dateKey);
  storage.set(StorageKeys.dailyPickId, picked.id);
  return picked.id;
}

/**
 * 标记一个场景为最近学习过(7 天去重用)。
 */
export function markScenarioViewed(id: string): void {
  const recent = getRecentIds();
  const next = [id, ...recent.filter((x) => x !== id)].slice(0, 7);
  storage.set(StorageKeys.recentScenarioIds, JSON.stringify(next));
}