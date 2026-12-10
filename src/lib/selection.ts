"use client";

import { useSyncExternalStore } from "react";
import { HERO_DEFAULT_ID, HERO_LINEUP } from "@/data/hero-lineup";

/**
 * Lata escolhida no seletor da hero. Estado mínimo e compartilhado:
 * a hero (F4b–c), o CanStage (F5), o explorador de linhas (F7) e o
 * fechamento (F13) leem o mesmo `selectedId`.
 * No servidor e na hidratação vale sempre a lata inicial (sem divergência).
 */
let selectedId: string = HERO_DEFAULT_ID;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = (): string => selectedId;
const getServerSnapshot = (): string => HERO_DEFAULT_ID;

/** Id da lata escolhida (sempre um id de HERO_LINEUP). */
export function useSelectedId(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Escolhe uma lata do seletor. Ids fora de HERO_LINEUP são ignorados. */
export function selectProduct(id: string): void {
  if (id === selectedId || !HERO_LINEUP.includes(id)) return;
  selectedId = id;
  listeners.forEach((l) => l());
}
