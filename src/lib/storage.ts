import { useEffect, useRef, useState } from 'react';

/** Reads a JSON value from localStorage. Returns undefined when missing, unreadable or blocked. */
export function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (e.g. some privacy modes); state still works for this session.
  }
}

/**
 * React state mirrored to localStorage under `key`, kept in sync across browser tabs.
 * `parse` must turn any stored value (or undefined) into a valid state.
 */
export function usePersistentState<T>(
  key: string,
  parse: (stored: unknown) => T,
  serialize: (value: T) => unknown,
) {
  const parseRef = useRef(parse);
  parseRef.current = parse;
  const [value, setValue] = useState<T>(() => parse(readJson(key)));

  useEffect(() => {
    writeJson(key, serialize(value));
    // `serialize` is expected to be a pure mapping, so it is not a dependency.
  }, [key, value]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) setValue(parseRef.current(readJson(key)));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  return [value, setValue] as const;
}

/** Parses a stored list of IDs into a Set, dropping anything not in `known`. */
export function parseIdSet(stored: unknown, known: ReadonlySet<string>): Set<string> {
  if (!Array.isArray(stored)) return new Set();
  return new Set(stored.filter((id): id is string => typeof id === 'string' && known.has(id)));
}
