# safe-json-result

Parse JSON and read/write JSON values through a Storage-compatible object without letting parse, serialization, or browser storage exceptions escape.

## Install

This package is currently available from GitHub and has not been published to npm yet:

```sh
npm install github:Ali-Dakoumi/safe-json-result
```

After an npm release, install it with `npm install safe-json-result`.

## Usage

```js
import { safeGetJson, safeParseJson, safeSetJson } from "safe-json-result"

const parsed = safeParseJson('{"theme":"dark"}')
if (parsed.ok) console.log(parsed.value.theme)

const saved = safeSetJson(localStorage, "preferences", { theme: "dark" })
const preferences = safeGetJson(localStorage, "preferences")
```

Pass storage explicitly rather than reading the global `localStorage`; this keeps the package safe to import in server-rendered and non-browser code. Results are discriminated by `ok`. Storage reads distinguish missing keys, invalid JSON, and storage access errors. Writes distinguish JSON serialization errors from storage errors.

The generic type parameter describes the expected TypeScript value; it does not validate untrusted data at runtime. Use a schema validator when runtime shape validation is required.

## Development

Requires Node.js 20 or newer. This package has no runtime or development dependencies.

```sh
npm test
npm run check
```

## License

MIT
