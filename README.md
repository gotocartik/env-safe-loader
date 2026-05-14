# env-safe-loader-pro

> **Safe, zero-dependency environment variable validation for Node.js (ESM).**  
> Validate, coerce, and protect your runtime config — before your app breaks in production.

[![npm version](https://img.shields.io/npm/v/env-safe-loader-pro)](https://www.npmjs.com/package/env-safe-loader-pro)
[![npm downloads](https://img.shields.io/npm/dm/env-safe-loader-pro)](https://www.npmjs.com/package/env-safe-loader-pro)
[![license](https://img.shields.io/npm/l/env-safe-loader-pro)](LICENSE)
[![node current](https://img.shields.io/node/v/env-safe-loader-pro)](https://nodejs.org/)

Every Node.js app relies on `process.env` — but raw environment variables are **always strings**, often missing, and silently `undefined`. One typo in your `.env` file or a missing variable in production can cause cryptic runtime errors that take hours to debug.

**env-safe-loader-pro** wraps `process.env` in a JavaScript `Proxy` so you can validate, transform, and safely access environment variables with a clean, chainable API. If something's wrong, you get a **clear, colored error message** instantly — at startup, not at 3 AM when your server crashes.

---

## Features

- ✅ **Zero dependencies** — no `chalk`, no `lodash`, no bloat
- ✅ **ESM native** — `import { env } from "env-safe-loader-pro"`
- ✅ **Proxy-based** — access any env var without predefining a schema
- ✅ **7 validators** — `required`, `number`, `boolean`, `enum`, `default`, `url`, `email`
- ✅ **Colored error messages** — red for errors, yellow for warnings, white for debug
- ✅ **Fail-fast** — validate on startup, crash with clear messages before serving traffic
- ✅ **Lightweight** — single file, ~2 KB, no runtime overhead

---

## Install

```bash
npm install env-safe-loader-pro
```

> Requires Node.js **16+** (ESM).  
> Works with any framework: Express, Fastify, Next.js, NestJS, Koa, or bare Node.

---

## Quick Start

```js
import { env } from "env-safe-loader-pro";

// Coerce to number
const PORT = env.PORT.number();

// Ensure it exists
const JWT_SECRET = env.JWT_SECRET.required();

// Validate against allowed values
const NODE_ENV = env.NODE_ENV.enum(["development", "production", "test"]);

// Parse boolean strings
const IS_ADMIN = env.IS_ADMIN.boolean();

// Validate URL format
const DB_URL = env.DATABASE_URL.url();

// Validate email format
const ADMIN_EMAIL = env.ADMIN_EMAIL.email();

// Fallback with default
const TIMEOUT = env.TIMEOUT.default(5000);
```

---

## API Reference

Every property on `env` returns a **validator chain** with the following methods:

---

### `.required()`

Ensures the variable is **defined, non-null, and non-empty**.  
Throws immediately if missing — no silent `undefined` propagating through your app.

```js
const SECRET = env.JWT_SECRET.required();
// ✅ "supersecret" — if process.env.JWT_SECRET = "supersecret"
// ❌ Throws:  Missing required env variable: JWT_SECRET
```

| Input | Result |
|-------|--------|
| `"supersecret"` | `"supersecret"` |
| `undefined` | ❌ throws |
| `""` | ❌ throws |
| `null` | ❌ throws |

---

### `.number()`

Converts the string value to a **JavaScript number**.  
Throws if the variable is missing or the value is not numeric.

```js
const PORT = env.PORT.number();
// ✅ 3000 — if process.env.PORT = "3000"
// ❌ Throws: PORT must be a valid number
```

| Input | Result |
|-------|--------|
| `"3000"` | `3000` |
| `"3.14"` | `3.14` |
| `"abc"` | ❌ throws |
| `""` | ❌ throws |
| `undefined` | ❌ throws |

---

### `.boolean()`

Converts the string `"true"` or `"false"` to a **boolean**.  
Any other value (including missing) throws an error. Strictly only `"true"` → `true`.

```js
const IS_ADMIN = env.IS_ADMIN.boolean();
// ✅ true — if process.env.IS_ADMIN = "true"
// ✅ false — if process.env.IS_ADMIN = "false"
// ❌ Throws: Missing env variable: IS_ADMIN
```

| Input | Result |
|-------|--------|
| `"true"` | `true` |
| `"false"` | `false` |
| `undefined` | ❌ throws |
| `""` | ❌ throws |

---

### `.enum(options)`

Validates the value against a **list of allowed options**.  
Essential for `NODE_ENV` and other constrained config values.

```js
const NODE_ENV = env.NODE_ENV.enum(["development", "production", "test"]);
// ✅ "development" — matches
// ❌ Throws: NODE_ENV must be one of: development, production, test
```

| Input | Options | Result |
|-------|---------|--------|
| `"development"` | `["development", "production"]` | `"development"` |
| `"staging"` | `["development", "production"]` | ❌ throws |
| `undefined` | `["development", "production"]` | ❌ throws |

---

### `.default(value)`

Returns the **provided default** if the variable is undefined, null, or empty.  
Emits a **yellow warning** so you know a fallback is active.

```js
const TIMEOUT = env.TIMEOUT.default(5000);
// ✅ 5000 — if process.env.TIMEOUT is not set (warning logged)
// ✅ "10000" — if process.env.TIMEOUT = "10000" (string returned as-is)
```

| Input | Default | Result |
|-------|---------|--------|
| `undefined` | `5000` | `5000` + ⚠ warning |
| `""` | `5000` | `5000` + ⚠ warning |
| `"10000"` | `5000` | `"10000"` |

> **Note:** `default()` returns the raw string value if the variable exists.  
> Chain it with other validators: `env.PORT.default("3000").number()`

---

### `.url()`

Validates the value is a **well-formed URL** using the built-in `URL` constructor.  
Throws on invalid URLs.

```js
const DB_URL = env.DATABASE_URL.url();
// ✅ "https://mongodb.com:27017" — valid
// ❌ Throws: DATABASE_URL must be a valid URL
```

| Input | Result |
|-------|--------|
| `"https://example.com"` | `"https://example.com"` |
| `"postgres://user:pass@localhost:5432/db"` | `"postgres://user:pass@localhost:5432/db"` |
| `"not-a-url"` | ❌ throws |
| `""` | ❌ throws |

Supports all protocols: `http://`, `https://`, `postgres://`, `redis://`, `amqp://`, etc.

---

### `.email()`

Validates the value is a **valid email address** format.  
Uses a lean regex — no 100 KB validation library needed.

```js
const EMAIL = env.ADMIN_EMAIL.email();
// ✅ "admin@example.com" — valid
// ❌ Throws: ADMIN_EMAIL must be a valid email
```

| Input | Result |
|-------|--------|
| `"user@domain.com"` | `"user@domain.com"` |
| `"user+tag@domain.co.uk"` | `"user+tag@domain.co.uk"` |
| `"not-an-email"` | ❌ throws |
| `"@domain.com"` | ❌ throws |
| `""` | ❌ throws |

---

## Error Formatting

Errors are color-coded in the terminal (no dependencies — pure ANSI escape codes):

```
  ❌ Missing required env variable: JWT_SECRET    ← red (fatal)
  ⚠ TIMEOUT not set, using default: 5000          ← yellow (warning)
  Verbosity or debug messages here                 ← white (verbose)
```

| Style | Function | Used for |
|-------|----------|----------|
| 🔴 Red | `error()` | Validation failures — crashes the process |
| 🟡 Yellow | `warn()` | Fallback warnings — `default()` fallback |
| ⚪ White | `debug()` | Verbose / debug logging |

### Exported Helpers

```js
import { env, warn, debug } from "env-safe-loader-pro";

warn("Redis connection timeout, using default");
// ⚠ Redis connection timeout, using default

debug("Loaded config for environment: development");
// Loaded config for environment: development
```

---

## Real-World Examples

### Express / Fastify Server

```js
import { env } from "env-safe-loader-pro";

const config = {
  port: env.PORT.default("3000").number(),
  nodeEnv: env.NODE_ENV.enum(["development", "production", "test"]),
  dbUrl: env.DATABASE_URL.url(),
  jwtSecret: env.JWT_SECRET.required(),
  redisUrl: env.REDIS_URL.default("redis://localhost:6379").url(),
};

console.log(`Server starting on port ${config.port} (${config.nodeEnv})`);
```

### Database Connection

```js
import pg from "pg";
import { env } from "env-safe-loader-pro";

const pool = new pg.Pool({
  host: env.DB_HOST.required(),
  port: env.DB_PORT.default("5432").number(),
  database: env.DB_NAME.required(),
  user: env.DB_USER.required(),
  password: env.DB_PASSWORD.required(),
  ssl: env.DB_SSL.boolean(),
});
```

### Next.js / Frontend Config

```js
// next.config.js
import { env } from "env-safe-loader-pro";

export default {
  publicRuntimeConfig: {
    apiUrl: env.NEXT_PUBLIC_API_URL.url(),
    appEnv: env.NEXT_PUBLIC_APP_ENV.enum(["staging", "production"]),
    sentryDsn: env.SENTRY_DSN.url(),
  },
};
```

---

## Best Practices

1. **Validate at process start** — call all validators before your server listens:

```js
// config.js
import { env } from "env-safe-loader-pro";

export const config = {
  port: env.PORT.number(),
  dbUrl: env.DATABASE_URL.url(),
  jwtSecret: env.JWT_SECRET.required(),
};

// server.js
import { config } from "./config.js";
// If anything is missing, the process exits here
app.listen(config.port);
```

2. **Use `required()` for secrets** — API keys, tokens, passwords should always be required.

3. **Use `default()` with `number()`** — chain validators for typed defaults:

```js
const PORT = env.PORT.default("4000").number();
```

4. **Group related vars** — organize config into objects for clarity:

```js
const db = {
  host: env.DB_HOST.required(),
  port: env.DB_PORT.default("5432").number(),
};
```

5. **Don't forget `.env` files** — pair with `dotenv` for local development:

```bash
npm install dotenv
```

```js
import "dotenv/config";
import { env } from "env-safe-loader-pro";
```

---

## Why not just use `process.env`?

| Issue | `process.env` | `env-safe-loader-pro` |
|-------|---------------|-------------------|
| Always string | ✅ Yes | ✅ but can coerce |
| Missing = `undefined` | ✅ Yes, silently | ❌ Throws clearly |
| Type coercion | ❌ Manual | ✅ Built-in methods |
| Boolean parsing | ❌ Manual | ✅ `.boolean()` |
| Enum validation | ❌ Manual | ✅ `.enum([])` |
| URL validation | ❌ Manual | ✅ `.url()` |
| Default values | ❌ Manual | ✅ `.default()` |
| Error messages | ❌ `undefined` | ✅ Colored, descriptive |
| Bundle size | 0 KB | ~2 KB |

---

## Requirements

- Node.js **16+** (ESM)
- No transpilers or build tools needed

---

## Related

- [`dotenv`](https://www.npmjs.com/package/dotenv) — load `.env` files into `process.env`
- [`env-smart`](https://www.npmjs.com/package/env-smart) — env loading with types
- [`envalid`](https://www.npmjs.com/package/envalid) — environment variable validation

**env-safe-loader-pro** is smaller, zero-dependency, and focused purely on validation + coercion — no file loading, no schema objects, just a clean Proxy API.

---

## Keywords

`environment variables` `env validation` `env safe` `env loader`  
`dotenv alternative` `config validation` `node.js env` `env types`  
`env parser` `env schema` `env required` `env boolean` `env number`  
`env default` `env enum` `env url` `env email` `runtime config`  
`process.env` `env safe loader` `env validator` `env checker`  
`env guard` `env typing` `env transform` `env sanitize`

---

## License

MIT © [Karthik](https://github.com/gotocartik)
