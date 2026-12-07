import type { DetectionRecord } from '../types/waste';

const LOCAL_STORAGE_KEY = 'wrm_detection_history_v1';
const THEME_STORAGE_KEY = 'wrm_theme_preference';
const DB_NAME = 'waste_recovery_machine_db';
const DB_VERSION = 1;
const STORE_NAME = 'detections';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadDetectionHistory(): Promise<DetectionRecord[]> {
  try {
    const db = await openDatabase();
    const records = await new Promise<DetectionRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as DetectionRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return records.sort((a, b) => b.serialNumber - a.serialNumber);
  } catch {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as DetectionRecord[];
      return Array.isArray(parsed)
        ? parsed.sort((a, b) => b.serialNumber - a.serialNumber)
        : [];
    } catch {
      return [];
    }
  }
}

export async function saveDetectionRecord(record: DetectionRecord): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to LocalStorage without oversized thumbnails
    try {
      const existing = await loadDetectionHistory();
      const compactRecord: DetectionRecord = { ...record, thumbnailDataUrl: undefined };
      const next = [compactRecord, ...existing].slice(0, 200);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors silently
    }
  }
}

export async function deleteDetectionRecord(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    try {
      const existing = await loadDetectionHistory();
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(existing.filter((r) => r.id !== id))
      );
    } catch {
      // ignore
    }
  }
}

export async function clearAllDetectionHistory(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export async function syncRecordToBackend(
  apiBaseUrl: string,
  record: DetectionRecord
): Promise<void> {
  if (!apiBaseUrl) return;
  try {
    await fetch(`${apiBaseUrl.replace(/\/$/, '')}/api/history`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: record.id,
        objectName: record.objectName,
        rawLabel: record.rawLabel,
        category: record.category,
        categoryLabel: record.categoryLabel,
        bin: record.bin,
        binLabel: record.binLabel,
        confidence: record.confidence,
        confidenceTier: record.confidenceTier,
        timestamp: record.timestamp,
        source: record.source,
        engineUsed: record.engineUsed,
        isDemoMode: record.isDemoMode,
        disposalInstruction: record.disposalInstruction,
      }),
    });
  } catch {
    // Backend sync is optional; IndexedDB already persisted locally
  }
}

export function getSavedTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}
