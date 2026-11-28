import { useSyncExternalStore } from "react";

// Estado das demos guardado no navegador (localStorage).
// Cada demo cria o seu store com dados de exemplo; "Restaurar dados"
// volta para eles. Se o localStorage falhar (aba anônima, bloqueio),
// a demo continua funcionando só na memória.

type Listener = () => void;

export interface Store<T> {
  get: () => T;
  set: (next: T | ((current: T) => T)) => void;
  reset: () => void;
  subscribe: (listener: Listener) => () => void;
  key: string;
}

const PREFIX = "diogo-demos:";

export function createStore<T>(key: string, version: number, seed: () => T): Store<T> {
  const storageKey = `${PREFIX}${key}:v${version}`;
  const listeners = new Set<Listener>();

  const load = (): T => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      // sem acesso ao localStorage: segue com os dados de exemplo
    }
    return seed();
  };

  let state: T | undefined;

  const get = () => {
    if (state === undefined) state = load();
    return state;
  };

  const save = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // ignora: o estado continua na memória
    }
  };

  const emit = () => listeners.forEach((listener) => listener());

  return {
    key: storageKey,
    get,
    set(next) {
      state = typeof next === "function" ? (next as (current: T) => T)(get()) : next;
      save();
      emit();
    },
    reset() {
      state = seed();
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignora
      }
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

/** Id curto e legível para registros novos */
export const newId = (prefix = "") =>
  `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
