// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Application state with localStorage persistence and demo reset.
// Connections: src/seed.ts, src/types.ts, src/App.tsx, src/views/.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppState } from './types';
import { seedState } from './seed';

const STORAGE_KEY = 'delegated-state-v1';

interface Store {
  state: AppState;
  update: (fn: (draft: AppState) => AppState) => void;
  resetDemo: () => void;
  importState: (json: string) => string | null;
  exportState: () => string;
}

const StoreContext = createContext<Store | null>(null);

function loadInitial(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === 1 && Array.isArray(parsed.metrics)) return parsed;
    }
  } catch {
    // Corrupt storage falls back to demo data.
  }
  return seedState();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked: app keeps working in memory.
    }
  }, [state]);

  const store = useMemo<Store>(
    () => ({
      state,
      update: (fn) => setState((prev) => fn(structuredClone(prev))),
      resetDemo: () => setState(seedState()),
      exportState: () => JSON.stringify(state, null, 2),
      importState: (json) => {
        try {
          const parsed = JSON.parse(json) as AppState;
          if (parsed.version !== 1 || !Array.isArray(parsed.metrics) || !Array.isArray(parsed.members)) {
            return 'That file is not a Delegated export.';
          }
          setState(parsed);
          return null;
        } catch {
          return 'That file could not be read as JSON.';
        }
      },
    }),
    [state],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}
