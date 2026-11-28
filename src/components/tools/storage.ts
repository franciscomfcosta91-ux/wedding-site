"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { z } from "zod";

/**
 * Versioned localStorage persistence for tool state that stays on the
 * visitor's device. Never synchronised to any server. Invalid, outdated or
 * unreadable data is discarded safely (private mode, quota, corrupted JSON).
 */
interface Envelope<T> {
  v: number;
  savedAt: string;
  data: T;
}

export function readLocal<T>(key: string, version: number, schema: z.ZodType<T>): T | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Envelope<unknown>;
    if (parsed?.v !== version) return undefined;
    const result = schema.safeParse(parsed.data);
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}

export function writeLocal<T>(key: string, version: number, data: T): boolean {
  try {
    const envelope: Envelope<T> = { v: version, savedAt: new Date().toISOString(), data };
    window.localStorage.setItem(key, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

function storageAvailable(): boolean {
  try {
    const probe = "__storage_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function removeLocal(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

/** State persisted locally after hydration. Returns [value, setValue, clear, storageAvailable]. */
export function useLocalState<T>(key: string, version: number, schema: z.ZodType<T>, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const [available, setAvailable] = useState(true);
  // Read the schema through a ref so an inline schema cannot retrigger hydration.
  const schemaRef = useRef(schema);

  useEffect(() => {
    const stored = readLocal(key, version, schemaRef.current);
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate from storage once, after mount, to avoid SSR mismatch */
    if (stored !== undefined) setValue(stored);
    setAvailable(storageAvailable());
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [key, version]);

  useEffect(() => {
    if (loaded) writeLocal(key, version, value);
  }, [key, version, value, loaded]);

  const clear = useCallback(() => {
    removeLocal(key);
    setValue(initial);
  }, [key, initial]);

  return [value, setValue, clear, available] as const;
}
