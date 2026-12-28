# LinkWeave — Open Agentic Web MVP Profile 0.3 Browser Runtime & Mesh Studio

**Live App:** [https://linkweave-oaw.gabrielvalle.workers.dev](https://linkweave-oaw.gabrielvalle.workers.dev)  
**Open Agentic Web Challenge** submission (`$10,000 USD` Cash Prizes — Cognizant AI Lab, MIT Media Lab NANDA, Mozilla, AWS).

LinkWeave is an **MIT-licensed**, **MVP Profile 0.3 conforming** open agentic website and reusable browser-native ES-module runtime (`runtime.js`). It lets visitors and peer agent websites inspect, audit, and visualize multi-agent networks directly in the browser — with **zero server-side LLM calls**, **explicit cross-origin user consent**, and **deny-by-default private context stripping**.

## Conforming Public Artifacts (CORS `*`)
- **Manifest:** [`/agent-manifest.json`](https://linkweave-oaw.gabrielvalle.workers.dev/agent-manifest.json)
- **Declarative Network Graph:** [`/linkweave_mesh.network.json`](https://linkweave-oaw.gabrielvalle.workers.dev/linkweave_mesh.network.json) (3 agents: `mesh_coordinator`, `spec_auditor`, `topology_mapper`)
- **Peer Link Map:** [`/links.json`](https://linkweave-oaw.gabrielvalle.workers.dev/links.json) (`version: 1`)
- **A2A Agent Card:** [`/.well-known/agent-card.json`](https://linkweave-oaw.gabrielvalle.workers.dev/.well-known/agent-card.json)
- **Reusable Browser Runtime:** [`/runtime.js`](https://linkweave-oaw.gabrielvalle.workers.dev/runtime.js)

```js
import { AgenticBrowserRuntime, auditMvpConformance }
  from "https://linkweave-oaw.gabrielvalle.workers.dev/runtime.js";
```

## Key Features
- **Tenet 1 — Declarative Representation:** Pure Neuro SAN HOCON-compatible JSON network with JSON Schema parameters, explicit `private_context.default = "deny"`, and bounded `execution_limits`.
- **Tenet 2 — Pure Browser Execution & Consent (§3.2):** Standalone ES module validates the graph before any call, prompts the visitor before contacting any third-party origin, fails closed on denial or CORS blocks, and visualizes agents across origin trust boundaries in a live SVG graph.
- **Tenet 3 — Pluggable Inference (BYOK):** Supports **Mozilla Otari**, **OpenAI**, and **Google Gemini** directly from browser RAM (keys are never sent to servers or peers), plus a zero-key deterministic local planner so judges can run everything immediately.
- **10-Point Peer Spec Auditor:** Paste any Open Agentic Web site URL to audit live over CORS and inspect its manifest & `.network.json`.

## Local Verification
```bash
npm install
npm run typecheck
npm test
```

## License & AI Tool Disclosure
MIT License. Built by Gabriel Antonio Valle Castillo for the Open Agentic Web Challenge. AI coding assistance (**Antigravity / Gemini**) was used to scaffold TypeScript/JS modules, write unit tests, and craft the UI/SVG topology graph. All runtime validation, consent checks, CORS serving, and conformance audits execute deterministically in the browser.
