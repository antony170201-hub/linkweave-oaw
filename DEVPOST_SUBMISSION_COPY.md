# Open Agentic Web Challenge — Devpost Submission Copy (`LinkWeave`)

**Deadline:** January 11, 2027 · 11:00 AM GMT-5 (`16:00 UTC`)  
**Prizes:** `$5,000` (1st) · `$3,000` (2nd) · `$2,000` (3rd) USD cash + Mozilla Otari credits

---

## 1. Required Fields
- **Project Name:** `LinkWeave`
- **Elevator Pitch / Tagline** *(≤ 200 chars)*:
  > MVP Profile 0.3 conforming open agentic website, reusable browser ES-module runtime (`runtime.js`), and cross-origin peer conformance auditor with zero server-side LLM calls.
- **Try it out links:**
  1. `https://linkweave-oaw.gabrielvalle.workers.dev` *(live app)*
  2. `https://github.com/antony170201-hub/linkweave-oaw` *(MIT open-source repo)*
  3. `https://linkweave-oaw.gabrielvalle.workers.dev/agent-manifest.json` *(public manifest)*
  4. `https://linkweave-oaw.gabrielvalle.workers.dev/linkweave_mesh.network.json` *(declarative network JSON)*
  5. `https://linkweave-oaw.gabrielvalle.workers.dev/runtime.js` *(reusable ES module)*
- **YouTube Video URL:** *(record 90s clip using `RECORDING_SCRIPT_90S.md` with your own voice — **required: NOT AI generated** — upload Public to YouTube)*
- **Built With Tags:**
  `open-agentic-web`, `javascript`, `typescript`, `cloudflare-workers`, `html5`, `css3`, `svg`, `json-schema`, `cors`, `a2a`, `multi-agent`, `byok`

---

## 2. Project Story (Markdown)

### Inspiration
The Open Agentic Web succeeds only if independent websites can publish portable agent networks, execute safely inside a normal browser, and audit whether peer sites follow the same trust rules. I built **LinkWeave** as both a **100% MVP Profile 0.3 conforming agentic website** and a **reusable zero-dependency ES-module runtime (`runtime.js`)** that any site can import to validate, consent-gate, visualize, and audit peer agent networks.

### What it does
- **Conforming Public Artifacts (CORS `*`):** Publishes `/agent-manifest.json`, `/linkweave_mesh.network.json` (pure declarative Neuro SAN HOCON-compatible JSON with 3 agents), `/links.json`, `/.well-known/agent-card.json` (A2A discovery), and `/runtime.js`.
- **Browser-Native Multi-Agent Execution (`runtime.js`):** Front agent `mesh_coordinator` validates the network graph before any call, enforces bounded execution limits (`max_depth=4`, `max_invocations=12`), delegates auditing to `spec_auditor` and SVG mapping to `topology_mapper`, and emits a live structured trace.
- **Explicit Cross-Origin Consent & Privacy (§3.2):** Before contacting any third-party origin, LinkWeave strips private context fields (deny-by-default), omits credentials, and prompts the visitor with an explicit Approve/Deny modal. Denials and CORS failures fail closed.
- **10-Point Peer Spec Auditor & Live SVG Topology:** Audit LinkWeave itself or connect real community peers (`NandaSeal`, `Agent Customs`, `Shutdown Clerk`, or any pasted URL) to inspect their live conformance scorecard and visualize agents across dashed origin trust boundaries.
- **Pluggable Inference / BYOK (Tenet 3):** Supports **Mozilla Otari**, **OpenAI**, and **Google Gemini** directly from browser RAM (keys are never sent to servers or peer sites), plus a zero-key deterministic local planner so judges can run the entire workflow immediately.

### Reusable Open-Source Component (Potential Impact)
Any developer can import LinkWeave's runtime directly from the open web:
```js
import { AgenticBrowserRuntime, auditMvpConformance }
  from "https://linkweave-oaw.gabrielvalle.workers.dev/runtime.js";
```

### Verification
- `npm run typecheck` (`tsc --noEmit`): **0 errors**
- `npm test` (`node --test`): **4/4 passing** (100% MVP 0.3 conformance, duplicate/invalid `front_man` rejection, fail-closed consent + private-context stripping, bounded 3-agent execution)
- Live production CORS verified (`HTTP 200`, `Access-Control-Allow-Origin: *`) on all 5 public artifacts.
- Visual QA in Brave (`1920×1080`): **0 console errors**.

### AI Tool Disclosure
AI coding assistance (**Antigravity / Gemini**) was used to scaffold TypeScript/JS modules, author unit tests, and craft the UI/SVG topology graph. Per Open Agentic Web Challenge rules, the submitted demo video is recorded in the browser and narrated with the entrant's own voice (no AI-generated audio).
