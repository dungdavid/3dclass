// Vitest runs outside Next.js's "react-server" bundler condition, so the real
// `server-only` package would throw on import. This stub replaces it in tests
// (see vitest.config.ts alias) — the guarantee it provides is enforced by the
// build instead.
export {};
