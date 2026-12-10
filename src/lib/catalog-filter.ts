"use client";

import { useSyncExternalStore } from "react";
import { LINE_ORDER } from "@/data/lines";
import type { LineId } from "@/data/types";

/** Filtro do catálogo: "all", uma linha ou "fav" (seleção, não linha). */
export type CatalogFilter = "all" | "fav" | LineId;

const PARAM = "linha";
const isFilter = (v: string | null): v is CatalogFilter =>
  v === "all" || v === "fav" || (LINE_ORDER as readonly string[]).includes(v ?? "");

let current: CatalogFilter = "all";
const listeners = new Set<() => void>();

function readUrl(): CatalogFilter {
  const v = new URLSearchParams(window.location.search).get(PARAM);
  return isFilter(v) ? v : "all";
}

function emit() {
  for (const l of listeners) l();
}

/**
 * Atualiza o filtro e o `?linha=` da URL (sem navegação, sem rolar).
 * O histórico nativo é integrado ao roteador do Next.
 */
export function setCatalogFilter(f: CatalogFilter): void {
  current = f;
  const url = new URL(window.location.href);
  if (f === "all") url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, f);
  window.history.replaceState(window.history.state, "", url);
  emit();
}

function subscribe(cb: () => void) {
  if (listeners.size === 0) current = readUrl();
  listeners.add(cb);
  const onPop = () => {
    current = readUrl();
    emit();
  };
  window.addEventListener("popstate", onPop);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("popstate", onPop);
  };
}

export function useCatalogFilter(): CatalogFilter {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => "all",
  );
}
