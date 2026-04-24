"use client";

import { useSyncExternalStore } from "react";
import { isLanguage, type Language } from "@/data/catalog";

const STORAGE_KEY = "xuxaai-language";
const EVENT_NAME = "xuxaai-language-change";

function getLanguageSnapshot(): Language {
  if (typeof window === "undefined") {
    return "en";
  }

  const storedLanguage = window.localStorage.getItem(STORAGE_KEY);
  return isLanguage(storedLanguage) ? storedLanguage : "en";
}

function subscribe(onChange: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      onChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(EVENT_NAME, onChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(EVENT_NAME, onChange);
  };
}

export function usePersistentLanguage() {
  const language = useSyncExternalStore(subscribe, getLanguageSnapshot, () => "en");

  function setLanguage(nextLanguage: Language) {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    window.dispatchEvent(new Event(EVENT_NAME));
  }

  return [language, setLanguage] as const;
}
