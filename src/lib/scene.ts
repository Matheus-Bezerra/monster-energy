"use client";

import { gsap, MQ } from "./gsap";

/** Condições de mídia aceitas por `sceneMedia`. */
export type SceneHandlers = {
  /** Movimento permitido (qualquer largura). */
  motion?: () => void | (() => void);
  /** Movimento permitido e tela ≥ 761 px. */
  desktop?: () => void | (() => void);
  /** Movimento permitido e tela ≤ 760 px. */
  mobile?: () => void | (() => void);
  /** prefers-reduced-motion: reduce (estado final estático, sem pin). */
  reduced?: () => void | (() => void);
};

/** `?debug` na URL liga os marcadores do ScrollTrigger. */
export function isDebug(): boolean {
  return typeof window !== "undefined" && new URLSearchParams(window.location.search).has("debug");
}

/**
 * Completa a configuração de um ScrollTrigger de cena: recalcula valores em
 * `refresh` e mostra marcadores com `?debug`.
 */
export function sceneTrigger(vars: ScrollTrigger.Vars): ScrollTrigger.Vars {
  return { invalidateOnRefresh: true, markers: isDebug(), ...vars };
}

/**
 * Atalho para `gsap.matchMedia()` com o padrão das cenas. Chamar dentro de
 * `useGSAP` (a limpeza é automática). Retorna o contexto do matchMedia.
 */
export function sceneMedia(handlers: SceneHandlers): gsap.MatchMedia {
  const mm = gsap.matchMedia();
  const { motion, desktop, mobile, reduced } = handlers;
  if (motion) mm.add(MQ.motion, motion);
  if (desktop) mm.add(`${MQ.motion} and ${MQ.desktop}`, desktop);
  if (mobile) mm.add(`${MQ.motion} and ${MQ.mobile}`, mobile);
  if (reduced) mm.add(MQ.reduced, reduced);
  return mm;
}
