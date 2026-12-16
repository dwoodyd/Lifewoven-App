# Lifewoven app architecture

Existing stack: React 19, TypeScript, Wouter, Tailwind 4, Vite/VitePWA, Express 5, tRPC 11, Drizzle/MySQL-compatible TiDB, Manus OAuth/storage, and PayPal. Preserve the repository and framework. The server serves both `/api/*` and the compiled SPA on `PORT` (default 3000); development uses the existing `pnpm dev` entrypoint.

## Private practice boundary

A shared route boundary reads the existing `useAuth()` session state before mounting a practice page. Loading renders an accessible neutral state; guests receive a small public introduction and sign-in/create-account actions; authenticated members mount the original page unchanged. Preserve eager page imports: the established PWA reliability policy avoids stale lazy-route chunk failures after deployment. The boundary prevents anonymous rendering, not determined extraction from client-delivered JavaScript; it is not DRM or a substitute for server authorization. Personal data and paid operations continue to use existing protected tRPC procedures.

Public teaser metadata is separate from private practice content. Deep-link authentication retains its local query parameters. Public survey and claim redemption remain separate from the module tools.

## Design

Reuse Lifewoven's existing quiet structural shell, dark/light theme, serif headings, sans-serif body text, module accent colors, generous spacing, rounded borders, accessible controls, and reduced-motion behavior. Public module introductions contain no tool previews, blurred interiors, supporting lists, or reflection prompts. Use the existing Lifewoven mark for favicon/branding rather than generating artwork.

## Persistence and deployment

Durable member data stays in TiDB/object storage; Redis is optional for shared rate limits and currently falls back to process memory. Do not change Redis provisioning in this release. Preview and production share the managed database, so verification must be read-only or use isolated fixtures.

Production builds compile the existing Vite frontend and esbuild server; startup must not run schema migrations. The pre-existing migration ledger/index reconciliation is a separate maintenance item: indexes from migration 0041 were manually applied, and blindly invoking Drizzle migrations can fail. This release introduces no schema changes and must not execute `db:push` or migration scripts.

Checkpoints and live publications are separate facts. Record the deployed entry-bundle identity and validate real HTTP behavior after publication. Phone-sized browser tests do not establish installed iOS/Android behavior.
