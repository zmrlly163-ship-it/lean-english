import { SCENARIOS } from '@assets/scenarios';
import type { Scenario } from '@/types/scenario';

export function getAllScenarios(): Scenario[] {
  return SCENARIOS;
}

export function getScenarioById(id: string): Scenario | null {
  return SCENARIOS.find((s) => s.id === id) ?? null;
}

export function getScenariosByCategory(category: string): Scenario[] {
  if (category === 'all') return SCENARIOS;
  return SCENARIOS.filter((s) => s.category === category);
}

export function searchScenarios(query: string): Scenario[] {
  const q = query.trim().toLowerCase();
  if (!q) return SCENARIOS;
  return SCENARIOS.filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.titleEn.toLowerCase().includes(q) ||
      s.tags.some((t) => t.toLowerCase().includes(q)) ||
      s.description.toLowerCase().includes(q),
  );
}