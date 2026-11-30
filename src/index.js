function normalizeError(cause) {
  if (cause instanceof Error) return cause
  return new Error("Unexpected failure")
}

export function safeParseJson(source) {
  if (typeof source !== "string") {
    return {
      ok: false,
      error: new TypeError("Expected JSON input to be a string"),
    }
  }

  try {
    return { ok: true, value: JSON.parse(source) }
  } catch (cause) {
    return { ok: false, error: normalizeError(cause) }
  }
}

export function safeGetJson(storage, key) {
  let source

  try {
    source = storage.getItem(key)
  } catch (cause) {
    return { ok: false, reason: "storage", error: normalizeError(cause) }
  }

  if (source === null) return { ok: false, reason: "missing" }

  const result = safeParseJson(source)
  if (!result.ok) {
    return { ok: false, reason: "invalid-json", error: result.error }
  }

  return result
}

export function safeSetJson(storage, key, value) {
  let serialized

  try {
    serialized = JSON.stringify(value)
  } catch (cause) {
    return { ok: false, reason: "serialize", error: normalizeError(cause) }
  }

  if (serialized === undefined) {
    return {
      ok: false,
      reason: "serialize",
      error: new TypeError("Value cannot be represented as JSON"),
    }
  }

  try {
    storage.setItem(key, serialized)
    return { ok: true }
  } catch (cause) {
    return { ok: false, reason: "storage", error: normalizeError(cause) }
  }
}
