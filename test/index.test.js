import test from "node:test"
import assert from "node:assert/strict"
import { safeGetJson, safeParseJson, safeSetJson } from "../src/index.js"

function createMemoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, value)
    },
  }
}

test("parses valid JSON and preserves JSON null", () => {
  assert.deepEqual(safeParseJson('{"theme":"dark"}'), {
    ok: true,
    value: { theme: "dark" },
  })
  assert.deepEqual(safeParseJson("null"), { ok: true, value: null })
})

test("returns parse errors instead of throwing", () => {
  const result = safeParseJson("{")

  assert.equal(result.ok, false)
  if (!result.ok) assert.equal(result.error.name, "SyntaxError")
})

test("returns a type error for non-string input instead of throwing", () => {
  const result = safeParseJson(null)

  assert.equal(result.ok, false)
  if (!result.ok) {
    assert.equal(result.error.name, "TypeError")
    assert.equal(result.error.message, "Expected JSON input to be a string")
  }
})

test("distinguishes a missing storage key from stored JSON null", () => {
  const storage = createMemoryStorage({ present: "null" })

  assert.deepEqual(safeGetJson(storage, "absent"), {
    ok: false,
    reason: "missing",
  })
  assert.deepEqual(safeGetJson(storage, "present"), { ok: true, value: null })
})

test("returns invalid-json when stored content cannot be parsed", () => {
  const result = safeGetJson(createMemoryStorage({ prefs: "{" }), "prefs")

  assert.equal(result.ok, false)
  if (!result.ok) {
    assert.equal(result.reason, "invalid-json")
    assert.equal(result.error.name, "SyntaxError")
  }
})

test("catches storage read exceptions", () => {
  const result = safeGetJson(
    { getItem() { throw new Error("Storage is blocked") } },
    "prefs",
  )

  assert.deepEqual(result, {
    ok: false,
    reason: "storage",
    error: new Error("Storage is blocked"),
  })
})

test("writes JSON and reads it back", () => {
  const storage = createMemoryStorage()
  const value = { theme: "dark", compact: true }

  assert.deepEqual(safeSetJson(storage, "prefs", value), { ok: true })
  assert.deepEqual(safeGetJson(storage, "prefs"), { ok: true, value })
})

test("returns a serialization error for cyclic and non-JSON values", () => {
  const storage = createMemoryStorage()
  const cyclic = {}
  cyclic.self = cyclic

  const cyclicResult = safeSetJson(storage, "cyclic", cyclic)
  const undefinedResult = safeSetJson(storage, "undefined", undefined)

  assert.equal(cyclicResult.ok, false)
  if (!cyclicResult.ok) assert.equal(cyclicResult.reason, "serialize")
  assert.deepEqual(undefinedResult, {
    ok: false,
    reason: "serialize",
    error: new TypeError("Value cannot be represented as JSON"),
  })
})

test("catches storage write exceptions", () => {
  const result = safeSetJson(
    { setItem() { throw new Error("Storage quota exceeded") } },
    "prefs",
    { theme: "dark" },
  )

  assert.equal(result.ok, false)
  if (!result.ok) {
    assert.equal(result.reason, "storage")
    assert.equal(result.error.message, "Storage quota exceeded")
  }
})
