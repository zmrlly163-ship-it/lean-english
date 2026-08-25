/**
 * 存储层:Web 用 localStorage,Native 用 MMKV。
 * 提供统一 API,业务代码无感知。
 */
import { isWeb } from '@/lib/platform';

export interface StorageAdapter {
  getNumber(key: string): number | undefined;
  getString(key: string): string | undefined;
  getBoolean(key: string): boolean | undefined;
  set(key: string, value: string | number | boolean): void;
  delete(key: string): void;
}

class WebStorage implements StorageAdapter {
  private safeStorage(): Storage | null {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  getNumber(key: string): number | undefined {
    const s = this.safeStorage();
    if (!s) return undefined;
    const v = s.getItem(key);
    if (v == null) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  }

  getString(key: string): string | undefined {
    const s = this.safeStorage();
    return s ? s.getItem(key) ?? undefined : undefined;
  }

  getBoolean(key: string): boolean | undefined {
    const s = this.safeStorage();
    if (!s) return undefined;
    const v = s.getItem(key);
    if (v == null) return undefined;
    return v === '1' || v === 'true';
  }

  set(key: string, value: string | number | boolean): void {
    const s = this.safeStorage();
    if (!s) return;
    if (typeof value === 'boolean') s.setItem(key, value ? '1' : '0');
    else s.setItem(key, String(value));
  }

  delete(key: string): void {
    const s = this.safeStorage();
    if (s) s.removeItem(key);
  }
}

class MMKVStorage implements StorageAdapter {
  private mmkv: any = null;
  private ready = false;

  private async load() {
    if (this.ready) return;
    try {
      const mod = await import('react-native-mmkv');
      this.mmkv = new mod.MMKV({ id: 'lean-storage' });
      this.ready = true;
    } catch {
      this.ready = true; // 避免反复尝试
    }
  }

  getNumber(key: string): number | undefined {
    if (!this.mmkv) { void this.load(); return undefined; }
    return this.mmkv.getNumber(key);
  }

  getString(key: string): string | undefined {
    if (!this.mmkv) { void this.load(); return undefined; }
    return this.mmkv.getString(key);
  }

  getBoolean(key: string): boolean | undefined {
    if (!this.mmkv) { void this.load(); return undefined; }
    return this.mmkv.getBoolean(key);
  }

  set(key: string, value: string | number | boolean): void {
    if (!this.mmkv) { void this.load(); return; }
    this.mmkv.set(key, value);
  }

  delete(key: string): void {
    if (!this.mmkv) { void this.load(); return; }
    this.mmkv.delete(key);
  }
}

export const storage: StorageAdapter = isWeb ? new WebStorage() : new MMKVStorage();

export const StorageKeys = {
  voiceRate: 'settings:voiceRate',
  voicePitch: 'settings:voicePitch',
  voiceName: 'settings:voiceName',
  autoPlay: 'settings:autoPlay',
  dailyPickDate: 'settings:dailyPickDate',
  dailyPickId: 'settings:dailyPickId',
  recentScenarioIds: 'settings:recentScenarioIds',
} as const;

export function getNumber(key: string, fallback: number): number {
  const v = storage.getNumber(key);
  return v ?? fallback;
}

export function getString(key: string): string | undefined {
  return storage.getString(key);
}

export function getBoolean(key: string, fallback: boolean): boolean {
  const v = storage.getBoolean(key);
  return v ?? fallback;
}