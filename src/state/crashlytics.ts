import { Capacitor } from '@capacitor/core';

interface FirebaseCrashlyticsPlugin {
  setEnabled?: (opts: { enabled: boolean }) => Promise<void>;
  log?: (opts: { message: string }) => Promise<void>;
  setCustomKey?: (opts: { key: string; value: string; type?: 'string' }) => Promise<void>;
  recordException?: (opts: {
    message: string;
    stacktrace?: { fileName?: string; lineNumber?: number; methodName?: string }[];
  }) => Promise<void>;
}

interface CapacitorWindowShape {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: {
      FirebaseCrashlytics?: FirebaseCrashlyticsPlugin;
    };
  };
}

function getCrashlyticsPlugin(): FirebaseCrashlyticsPlugin | null {
  try {
    if (typeof window === 'undefined') return null;
    const winCap = (window as unknown as CapacitorWindowShape).Capacitor;
    const isNative = Boolean(Capacitor.isNativePlatform?.() || winCap?.isNativePlatform?.());
    if (!isNative) return null;
    return winCap?.Plugins?.FirebaseCrashlytics ?? null;
  } catch {
    return null;
  }
}

export function isCrashlyticsAvailable(): boolean {
  return Boolean(getCrashlyticsPlugin());
}

function formatCrashMessage(err: unknown, context?: string): string {
  let detail = '';
  if (err instanceof Error) {
    const firstStack = err.stack ? err.stack.split('\n').slice(0, 4).join(' | ') : '';
    detail = firstStack || `${err.name}: ${err.message}`;
  } else if (typeof err === 'string') {
    detail = err;
  } else {
    try {
      detail = JSON.stringify(err) ?? String(err);
    } catch {
      detail = String(err);
    }
  }
  return context ? `[${context}] ${detail}` : detail;
}

export async function recordCrashException(err: unknown, context?: string): Promise<boolean> {
  const plugin = getCrashlyticsPlugin();
  if (!plugin) return false;
  const message = formatCrashMessage(err, context);
  try {
    if (context && plugin.setCustomKey) {
      await plugin.setCustomKey({ key: 'last_context', value: context, type: 'string' });
    }
    if (plugin.log) {
      await plugin.log({ message });
    }
    if (plugin.recordException) {
      await plugin.recordException({ message });
    }
    return true;
  } catch {
    return false;
  }
}

let crashlyticsListenersBound = false;

/**
 * Conditional zero-dependency Crashlytics initializer:
 * Attaches global window 'error' and 'unhandledrejection' listeners and forwards exceptions
 * only when running on native Capacitor with the FirebaseCrashlytics plugin bridge present.
 */
export function initCrashlytics(): boolean {
  if (typeof window === 'undefined') return false;
  if (!crashlyticsListenersBound) {
    crashlyticsListenersBound = true;
    window.addEventListener('error', event => {
      void recordCrashException(event.error ?? event.message, 'window.error');
    });
    window.addEventListener('unhandledrejection', event => {
      void recordCrashException(event.reason, 'unhandledrejection');
    });
  }
  const plugin = getCrashlyticsPlugin();
  if (plugin?.setEnabled) {
    void plugin.setEnabled({ enabled: true }).catch(() => {});
  }
  return Boolean(plugin);
}
