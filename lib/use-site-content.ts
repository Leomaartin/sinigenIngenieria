"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContent,
} from "./site-content";

let cache: SiteContent | null = null;
let inflight: Promise<SiteContent> | null = null;
const listeners = new Set<(c: SiteContent) => void>();

export function setSiteContentCache(content: SiteContent) {
  cache = content;
  listeners.forEach((listener) => listener(content));
}

export function loadSiteContent(): Promise<SiteContent> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch("/api/contenido", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        const merged = mergeSiteContent(json?.data);
        cache = merged;
        return merged;
      })
      .catch(() => DEFAULT_SITE_CONTENT)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/** Devuelve los textos del sitio editables desde el panel de administración. */
export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  useEffect(() => {
    let active = true;
    loadSiteContent().then((c) => {
      if (active) setContent(c);
    });
    listeners.add(setContent);
    return () => {
      active = false;
      listeners.delete(setContent);
    };
  }, []);

  return content;
}
