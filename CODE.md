# Sonorus AI — Code Review

**Review date:** June 2026  
**Scope:** Extension (`src/`), API server (`server/`), build/config  
**Version reviewed:** `0.1.0`

---

## Executive summary

Sonorus AI is a well-structured Manifest V3 Chrome extension with a React + TypeScript frontend, a small Node API proxy for OpenAI, and thoughtful UX choices (Shadow DOM isolation, theme system, contextual vocabulary). The codebase is readable, follows AGENTS.md conventions, and is suitable for an internship-quality MVP.

The largest gaps are **production readiness** (notes not persisted, API only runs locally, no tests), **security hardening** on the API server, and **feature completeness** (vocabulary still uses heuristics, not AI). None of these block local demos, but they should be addressed before a public Chrome Web Store launch.

**Overall grade: B+** — strong foundation, needs persistence, testing, and deployment work.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Webpage                                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Content script (Shadow DOM + React)                   │   │
│  │  FloatingToolbar → ExplanationPanel                   │   │
│  └───────────────────────┬──────────────────────────────┘   │
└────────────────────────────┼────────────────────────────────┘
                             │ chrome.runtime.sendMessage
┌────────────────────────────▼────────────────────────────────┐
│  Background service worker (MV3)                             │
│  EXPLAIN → apiClient → HTTP POST /api/explain                │
│  VOCAB   → mockApi / contextualVocab                         │
│  NOTES   → in-memory array (mockApi)                         │
└────────────────────────────┬────────────────────────────────┘
                             │ fetch (localhost:3001)
┌────────────────────────────▼────────────────────────────────┐
│  Node API server (server/index.ts)                           │
│  Rate limit → explainWithOpenAI → OpenAI API                 │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  Popup (React) — notes list, theme settings                  │
└─────────────────────────────────────────────────────────────┘
```

### Stack

| Layer | Technology |
|-------|------------|
| Extension UI | React 19, Tailwind CSS 3, TypeScript (strict) |
| Build | Vite 6, @crxjs/vite-plugin |
| Storage | `chrome.storage.local` (themes only) |
| AI | OpenAI `gpt-4o-mini` via backend proxy |
| API server | Node `http`, `tsx` |

---

## Strengths

### 1. Solid extension patterns

- **Shadow DOM** in `src/content/index.tsx` prevents host-page CSS from breaking the UI — essential for extensions on arbitrary sites.
- **Fixed positioning** corrected in `src/utils/positioning.ts` (viewport coords, not document + scroll).
- **`useExtensionMessage`** centralizes messaging and normalizes "Extension context invalidated" into a user-friendly error.

### 2. Type-safe messaging

`src/types/index.ts` defines discriminated union message types (`EXPLAIN`, `VOCAB`, `SAVE_NOTE`, `GET_NOTES`, `DELETE_NOTE`). The background router in `src/background/index.ts` is easy to follow and extend.

### 3. Theme system

`src/utils/theme.ts` + `src/hooks/useTheme.ts` use CSS custom properties with RGB channels for Tailwind opacity support — a non-obvious but correct approach. Theme syncs across popup and content script via `chrome.storage.onChanged`.

### 4. AI prompt quality

`server/explain.ts` includes a strong system prompt aligned with AGENTS.md: age-appropriate, factual, no unrelated analogies, concise output.

### 5. Component design

Small, focused components (`FloatingToolbar`, `ExplanationPanel`, `NoteCard`, `VocabList`, state components). No unnecessary UI library — keeps bundle simpler.

### 6. Developer experience

- `npm run typecheck` + strict TS
- `.env.example` documents required variables
- `.gitignore` excludes `.env`

---

## Issues by severity

### Critical

#### C1. Notes are not persisted

**File:** `src/services/mockApi.ts`

Notes live in a module-level `const notes: Note[] = []`. MV3 service workers are **ephemeral** — Chrome can terminate them at any time. All saved notes are lost on reload, extension update, or browser restart.

**Impact:** Core MVP feature ("Save notes for later review") does not reliably work.

**Recommendation:** Implement `src/services/storage.ts` using `chrome.storage.local`. Load notes on service worker startup; cap at ~200 notes with LRU eviction.

---

#### C2. API server is local-dev only

**Files:** `src/services/apiClient.ts`, `server/index.ts`

`VITE_API_BASE_URL` defaults to `http://localhost:3001`. Explain **only works** when:

1. The user runs `npm run dev:server`
2. The extension was built with the correct API URL

There is no deployment config, no production URL, and no health-check in the extension.

**Impact:** Explain fails silently or with network errors for any user who only installs the extension.

**Recommendation:** Deploy `server/` (Railway, Render, Fly.io), set `VITE_API_BASE_URL` at build time, add a connection status indicator in the popup.

---

#### C3. API has no authentication

**File:** `server/index.ts`

`Access-Control-Allow-Origin: *` and no API key or token on requests. Anyone who discovers the deployed URL can consume your OpenAI quota.

**Impact:** Cost abuse if the server is public.

**Recommendation:** Add a shared extension secret header, or short-lived tokens; tighten CORS to `chrome-extension://` origins; add request signing.

---

### High

#### H1. No automated tests

No unit, integration, or E2E tests. Regressions in selection logic, messaging, or API routing will only be caught manually.

**Recommendation:** Start with:

- `utils/sentences.ts`, `utils/positioning.ts`, `utils/contextualVocab.ts` (pure functions)
- API server `/api/explain` with mocked `fetch`
- Playwright or Vitest for one content-script flow

---

#### H2. Vocabulary is not AI-powered

**Files:** `src/utils/contextualVocab.ts`, `src/services/mockApi.ts`

Vocab uses regex heuristics and a small hardcoded sense dictionary. Quality varies widely; unrelated selections get generic syntax-based definitions.

**Impact:** Mismatch with product promise ("AI-powered vocabulary").

**Recommendation:** Add `POST /api/vocab` mirroring explain, or a single OpenAI call returning structured JSON for terms.

---

#### H3. No request body size limit on API

**File:** `server/index.ts` — `readBody()`

Unbounded body accumulation. A malicious client could send multi-megabyte payloads.

**Recommendation:** Cap body at ~16 KB; reject longer selections in the extension before sending.

---

#### H4. OpenAI cost exposure

No max length on `text` before calling OpenAI. Very large selections = high token cost.

**Recommendation:** Truncate or reject selections over ~4,000 characters in both extension and server.

---

#### H5. `fetchExplanation` bundled in service worker with hardcoded URL

**File:** `src/services/apiClient.ts` → imported by `src/background/index.ts`

`import.meta.env.VITE_API_BASE_URL` is resolved at **build time**. Changing API URL requires rebuild. Document this clearly for deploys.

---

### Medium

#### M1. Dead code in `mockApi.ts`

`explainText()` (lines 16–33) is unused after OpenAI integration. Remove or move to test fixtures.

---

#### M2. `tsconfig.json` excludes `server/`

Only `"include": ["src"]`. Server files are not typechecked by `npm run typecheck`.

**Recommendation:** Add `tsconfig.server.json` or include `server/**/*` in a project reference.

---

#### M3. Duplicate theme initialization

Theme is applied in:

- `src/content/index.tsx` (on mount)
- `src/hooks/useTheme.ts` (on hook mount)

Harmless but redundant. Consolidate to the hook only.

---

#### M4. `ContentApp.tsx` is a god component

~175 lines orchestrating explain, vocab, save, copy, panel state, and toolbar visibility.

**Recommendation:** Extract `useExplainPanel`, `useVocabPanel`, `useNoteSave` hooks.

---

#### M5. `VocabList` key collision

`key={term.word}` breaks if two terms share the same word (possible with fallback logic).

**Recommendation:** Use `key={\`${term.word}-${index}\`}` or a stable id.

---

#### M6. Clipboard API failures unhandled

**File:** `src/content/ContentApp.tsx` — `handleCopy`

`navigator.clipboard.writeText` can throw on non-HTTPS pages or denied permissions. No try/catch or user feedback.

---

#### M7. Google Fonts loaded from CDN

**File:** `src/index.css`

`@import url('https://fonts.googleapis.com/...')` in content script CSS triggers a network request on every page. Privacy and CSP considerations for a Web Store listing.

**Recommendation:** Self-host Inter via `@fontsource/inter` or bundle WOFF2 in `public/`.

---

#### M8. No delete confirmation for notes

**File:** `src/components/NoteCard.tsx`

Delete is one click with no undo. Easy mis-tap.

**Recommendation:** Confirm dialog or undo toast.

---

### Low

#### L1. `host.contains()` for Shadow DOM detection

**File:** `src/hooks/useSelection.ts`

Works in practice, but `node.getRootNode() === shadowRoot` is the more idiomatic check for shadow boundaries.

---

#### L2. Toolbar hidden while panel is open

**File:** `src/content/ContentApp.tsx` line 148

`!panelMode` hides toolbar when panel is open. User cannot switch from Explain to Vocab without closing panel first.

---

#### L3. Dev WebSocket errors

CRXJS dev mode (`npm run dev`) injects HMR WebSocket client. Errors in `chrome://extensions` when Vite is not running are expected — use `npm run build` for normal testing.

---

#### L4. `explainText` mock trigger (`text.includes('error')`)

Still in dead code path; remove when cleaning mockApi.

---

#### L5. Missing accessibility

- Delete button has `aria-label`; Expand/Close could use more ARIA
- No `prefers-reduced-motion` for animations
- Focus trap not implemented in side panel

---

## Security review

| Area | Status | Notes |
|------|--------|-------|
| API key storage | Good | Key in server `.env`, not in extension |
| `.gitignore` | Good | `.env` excluded |
| CORS | Weak | `*` on API — tighten for production |
| Rate limiting | Partial | In-memory per IP; resets on server restart |
| Input validation | Weak | No length limits |
| XSS | Good | React escaping; Shadow DOM isolation |
| Permissions | Broad | `<all_urls>` required for content scripts — expected |
| MV3 CSP | OK | Default extension CSP applies |

**Action:** Rotate OpenAI key if it was ever committed or exposed in chat/logs.

---

## Performance

| Concern | Detail |
|---------|--------|
| Content script bundle | ~220 KB gzipped React chunk — acceptable for MVP, consider preact or lighter runtime later |
| Shadow DOM CSS | Full Tailwind inlined in shadow — necessary tradeoff |
| Selection listeners | `mouseup`/`mousedown` on `document` — fine; avoid `selectionchange` without debounce |
| API latency | OpenAI ~2–5s — loading states handled well |
| Notes list | No virtualization — fine until ~50+ notes |

---

## Code quality metrics

| Metric | Assessment |
|--------|------------|
| TypeScript strict | Yes |
| Consistent naming | Yes |
| File organization | Matches AGENTS.md |
| Comments | Minimal, appropriate |
| Error handling | Good in UI; API could improve |
| DRY | Minor duplication in theme init, message handlers |
| Tests | None |

---

## File-by-file notes

| File | Notes |
|------|-------|
| `src/background/index.ts` | Clean router; consider splitting handlers per message type |
| `src/content/ContentApp.tsx` | Main orchestrator; refactor into hooks |
| `src/content/index.tsx` | Solid mount pattern; single-instance guard |
| `src/hooks/useSelection.ts` | Good shadow-aware selection; mousedown clears early |
| `src/hooks/useExtensionMessage.ts` | Good error normalization |
| `src/hooks/useTheme.ts` | Well-structured; syncs across contexts |
| `src/services/mockApi.ts` | Rename to `notesService.ts` once storage added; remove dead explain |
| `src/services/apiClient.ts` | Simple; add timeout and retry |
| `src/utils/contextualVocab.ts` | Clever heuristics; replace with AI for production |
| `src/utils/getSelectionContext.ts` | Good sentence extraction from DOM block |
| `src/utils/positioning.ts` | Correct fixed positioning math |
| `src/popup/PopupApp.tsx` | Clear two-tab layout |
| `src/components/*` | Consistent Tailwind usage |
| `server/index.ts` | Minimal HTTP server; add body limit and auth |
| `server/explain.ts` | Good prompt; consider JSON mode for structured output later |
| `manifest.json` | Correct MV3; `storage` permission present |
| `vite.config.ts` | CRXJS setup correct |

---

## Alignment with AGENTS.md

| Requirement | Status |
|-------------|--------|
| Explain selection (14-year-old level) | Done (OpenAI) |
| Vocabulary helper | Partial (heuristics, not AI) |
| Save notes | Partial (no persistence) |
| Quiz generation | Not started |
| Chrome Storage | Themes only, not notes |
| No emojis | Done |
| TypeScript strict | Done |
| Production-quality code | In progress |

---

## Recommended roadmap

### Phase 1 — Reliability (1–2 days)

1. Persist notes in `chrome.storage.local`
2. Remove dead `explainText` from mockApi
3. Add API body size + text length limits
4. Add `npm run typecheck` coverage for `server/`
5. Handle clipboard errors

### Phase 2 — Production (3–5 days)

1. Deploy API server with auth
2. Build extension with production `VITE_API_BASE_URL`
3. OpenAI-powered vocabulary endpoint
4. Popup connection status ("API online" / offline message)
5. Self-host fonts

### Phase 3 — Polish (1 week)

1. Unit + integration tests
2. Delete note confirmation
3. Note search / pagination
4. Quiz feature (AGENTS.md step 6)
5. Chrome Web Store assets + privacy policy

---

## Quick wins (can do today)

- [ ] Delete unused `explainText` in `mockApi.ts`
- [ ] Fix `VocabList` key to avoid duplicates
- [ ] Add `try/catch` around clipboard write
- [ ] Cap selection text length before API calls
- [ ] Add `README.md` with setup steps (`npm run dev:server` + `npm run build`)

---

## Conclusion

Sonorus AI has a **strong architectural foundation** for a student-focused Chrome extension. The Shadow DOM approach, typed messaging, theme system, and backend proxy show good engineering judgment.

Priority fixes before sharing widely:

1. **Persist notes**
2. **Deploy and secure the API**
3. **AI-powered vocabulary**
4. **Tests for core utils**

With those addressed, this is a credible portfolio piece and usable product for real students.
