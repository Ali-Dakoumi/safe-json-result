export type SafeJsonResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: Error }

export type JsonStorageReadResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: "missing" }
  | { ok: false; reason: "invalid-json" | "storage"; error: Error }

export type JsonStorageWriteResult =
  | { ok: true }
  | { ok: false; reason: "serialize" | "storage"; error: Error }

export interface StringStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function safeParseJson<T = unknown>(source: string): SafeJsonResult<T>

export function safeGetJson<T = unknown>(
  storage: Pick<StringStorage, "getItem">,
  key: string,
): JsonStorageReadResult<T>

export function safeSetJson<T>(
  storage: Pick<StringStorage, "setItem">,
  key: string,
  value: T,
): JsonStorageWriteResult
