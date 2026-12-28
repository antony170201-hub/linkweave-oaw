/**
 * LinkWeave Browser Runtime — Worldwide Agentic Web MVP Profile 0.3
 * Standalone ES module: usable directly from any web page or peer runtime.
 * License: MIT
 */

export function validateNetworkGraph(network) {
  const errors = [];
  if (!network || typeof network !== "object") {
    return { valid: false, errors: ["Network definition must be a JSON object."], agents: [], frontMan: null };
  }
  const meta = network.metadata || {};
  const tools = Array.isArray(network.tools) ? network.tools : null;
  if (!tools || tools.length === 0) {
    return { valid: false, errors: ["Network must declare a non-empty 'tools' array."], agents: [], frontMan: null };
  }

  const seen = new Set();
  for (const t of tools) {
    if (!t || typeof t.name !== "string" || !t.name.trim()) {
      errors.push("Every agent/tool entry must have a non-empty string 'name'.");
      continue;
    }
    if (seen.has(t.name)) {
      errors.push(`Duplicate agent/tool name detected: '${t.name}'.`);
    }
    seen.add(t.name);
    if (!t.function || typeof t.function.description !== "string" || !t.function.description.trim()) {
      errors.push(`Agent '${t.name}' is missing function.description.`);
    }
  }

  const frontMan = meta.front_man || tools[0]?.name || null;
  if (frontMan && !seen.has(frontMan)) {
    errors.push(`Declared front_man '${frontMan}' does not exist in tools[].`);
  }

  return {
    valid: errors.length === 0,
    errors,
    agents: Array.from(seen),
    frontMan,
    hasPrivateContextPolicy: Boolean(meta.private_context && meta.private_context.default === "deny"),
    hasExecutionLimits: Boolean(meta.execution_limits && Number(meta.execution_limits.max_invocations) > 0),
  };
}

export function stripPrivateContext(context = {}, allowedFields = []) {
  const allow = new Set(Array.isArray(allowedFields) ? allowedFields : []);
  const out = {};
  for (const [k, v] of Object.entries(context || {})) {
    if (allow.has(k)) out[k] = v;
  }
  return out;
}

export function auditMvpConformance({ siteBase, manifest, network, links, agentCard, corsOk }) {
  const checks = [];
  const add = (id, label, status, detail) => checks.push({ id, label, status, detail });

  add(
    "https",
    "HTTPS Origin",
    String(siteBase || "").startsWith("https://") ? "pass" : "warn",
    String(siteBase || "").startsWith("https://") ? "Published over HTTPS" : "HTTP only (local dev allowed)"
  );

  const hasManifest = Boolean(manifest && Array.isArray(manifest.networks) && manifest.networks.length > 0);
  add(
    "manifest",
    "agent-manifest.json",
    hasManifest ? "pass" : "fail",
    hasManifest ? `${manifest.networks.length} network(s) declared` : "Missing or invalid networks[] array"
  );

  const netCheck = validateNetworkGraph(network);
  add(
    "network_schema",
    "Declarative .network.json",
    netCheck.valid ? "pass" : "fail",
    netCheck.valid ? `Valid graph (${netCheck.agents.length} agents, front: ${netCheck.frontMan})` : netCheck.errors[0]
  );

  add(
    "front_man",
    "Valid front_man Entry",
    netCheck.frontMan && netCheck.agents.includes(netCheck.frontMan) ? "pass" : "fail",
    netCheck.frontMan ? `front_man='${netCheck.frontMan}'` : "No front agent resolved"
  );

  add(
    "links_json",
    "links.json Peer Map",
    links && links.version === 1 && links.networks ? "pass" : "warn",
    links && links.networks ? `Found ${Object.keys(links.networks).length} network link map(s)` : "Optional links.json not published"
  );

  add(
    "cors",
    "Browser CORS Access",
    corsOk === true ? "pass" : corsOk === false ? "fail" : "warn",
    corsOk === true ? "Cross-origin GET allowed" : corsOk === false ? "Blocked by browser CORS policy" : "Same-origin / unchecked"
  );

  add(
    "privacy_deny",
    "Private Context Deny-by-Default",
    netCheck.hasPrivateContextPolicy || manifest?.peer_policy?.private_context_default === "deny" ? "pass" : "warn",
    netCheck.hasPrivateContextPolicy || manifest?.peer_policy?.private_context_default === "deny"
      ? "Explicit deny-by-default boundary declared"
      : "Recommend adding metadata.private_context.default='deny'"
  );

  add(
    "exec_limits",
    "Bounded Execution Limits",
    netCheck.hasExecutionLimits ? "pass" : "warn",
    netCheck.hasExecutionLimits
      ? `max_depth=${network.metadata.execution_limits.max_depth}, max_invocations=${network.metadata.execution_limits.max_invocations}`
      : "No explicit execution_limits declared"
  );

  add(
    "pluggable_llm",
    "Pluggable Inference / BYOK",
    manifest?.llm_router?.host_pays_llm === false || Array.isArray(manifest?.llm_router?.supported_providers) ? "pass" : "warn",
    manifest?.llm_router ? `mode=${manifest.llm_router.mode || "configured"}` : "No llm_router metadata declared"
  );

  add(
    "agent_card",
    "A2A /.well-known/agent-card.json",
    agentCard && agentCard.name ? "pass" : "warn",
    agentCard && agentCard.name ? `Card published for '${agentCard.name}'` : "Optional A2A card absent"
  );

  const passes = checks.filter((c) => c.status === "pass").length;
  const fails = checks.filter((c) => c.status === "fail").length;
  const score = Math.round((passes / checks.length) * 100);
  return { score, passes, total: checks.length, fails, checks, networkSummary: netCheck };
}

export class AgenticBrowserRuntime {
  constructor(options = {}) {
    this.origin = options.origin || (typeof location !== "undefined" ? location.origin : "https://linkweave-oaw.gabrielvalle.workers.dev");
    this.fetchImpl = options.fetchImpl || (typeof fetch !== "undefined" ? fetch.bind(globalThis) : null);
    this.onConsentRequired = options.onConsentRequired || (async () => false);
    this.llmConfig = options.llmConfig || { provider: "local-deterministic", apiKey: "", model: "" };
    this.maxDepth = options.maxDepth || 4;
    this.maxInvocations = options.maxInvocations || 12;
  }

  deriveSiteBase(inputUrl) {
    const u = new URL(String(inputUrl).trim());
    let path = u.pathname.replace(/\/+$/, "");
    if (path.endsWith("/agent-manifest.json")) {
      path = path.slice(0, -"/agent-manifest.json".length);
    } else if (path.endsWith(".network.json")) {
      path = path.slice(0, path.lastIndexOf("/"));
    } else if (path.split("/").filter(Boolean).length >= 2 && !path.includes(".")) {
      // Handle https://peer.example/agents/transit -> https://peer.example/agents
      const parts = path.split("/");
      const last = parts[parts.length - 1];
      if (/^[a-z0-9_]+$/i.test(last) && last.includes("_")) {
        parts.pop();
        path = parts.join("/");
      }
    }
    return `${u.origin}${path}`;
  }

  async _safeFetchJson(url) {
    if (!this.fetchImpl) throw new Error("Fetch API unavailable in runtime.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const resp = await this.fetchImpl(url, {
        method: "GET",
        credentials: "omit", // Spec 3.4: never send caller credentials to public artifacts
        signal: controller.signal,
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status} fetching ${url}`);
      return await resp.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async callByokLlm(systemPrompt, userPrompt) {
    const { provider, apiKey, model } = this.llmConfig || {};
    if (!apiKey || provider === "local-deterministic") return null;

    if (provider === "openai" || provider === "mozilla-otari") {
      const endpoint =
        provider === "mozilla-otari"
          ? "https://api.otari.ai/v1/chat/completions"
          : "https://api.openai.com/v1/chat/completions";
      const resp = await this.fetchImpl(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: model || (provider === "mozilla-otari" ? "gpt-4o-mini" : "gpt-4o-mini"),
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.2,
          max_tokens: 300,
        }),
      });
      if (!resp.ok) throw new Error(`${provider} returned HTTP ${resp.status}`);
      const data = await resp.json();
      return data?.choices?.[0]?.message?.content || null;
    }

    if (provider === "gemini") {
      const mdl = model || "gemini-2.0-flash";
      const resp = await this.fetchImpl(
        `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          }),
        }
      );
      if (!resp.ok) throw new Error(`Gemini returned HTTP ${resp.status}`);
      const data = await resp.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    }
    return null;
  }

  async runAuditWorkflow({ targetUrl, query, privateContext = {}, depth = 0 }) {
    const trace = [];
    let invocations = 0;
    const log = (step, agent, detail, status = "ok") => {
      trace.push({ t: new Date().toISOString().slice(11, 19), step, agent, detail, status });
    };

    if (depth > this.maxDepth) throw new Error(`Execution depth limit exceeded (${this.maxDepth}).`);
    invocations++;
    if (invocations > this.maxInvocations) throw new Error("Max invocation limit exceeded.");

    const siteBase = this.deriveSiteBase(targetUrl);
    const targetOrigin = new URL(siteBase).origin;
    const isCrossOrigin = targetOrigin !== this.origin;

    log("validate", "mesh_coordinator", `Parsed site base: ${siteBase} (${isCrossOrigin ? "cross-origin" : "same-origin"})`);

    // Spec 3.2: Deny-by-default private context stripping across origins
    const safeContext = isCrossOrigin ? stripPrivateContext(privateContext, []) : privateContext;
    if (isCrossOrigin && Object.keys(privateContext || {}).length > 0) {
      log("privacy", "mesh_coordinator", `Stripped ${Object.keys(privateContext).length} private context key(s) before cross-origin contact.`, "warn");
    }

    // Spec 3.2: Explicit user consent before contacting third-party origins
    if (isCrossOrigin) {
      log("consent", "mesh_coordinator", `Requesting visitor consent to contact ${targetOrigin}`);
      const approved = await this.onConsentRequired({
        origin: targetOrigin,
        url: `${siteBase}/agent-manifest.json`,
        purpose: "Read public agent-manifest.json, .network.json, and links.json for MVP 0.3 conformance audit.",
      });
      if (!approved) {
        log("consent", "mesh_coordinator", `User denied contact with ${targetOrigin}. Failed closed.`, "blocked");
        return {
          ok: false,
          blocked: true,
          siteBase,
          targetOrigin,
          message: `Blocked by user consent policy: did not contact ${targetOrigin}.`,
          trace,
          safeContextKeys: Object.keys(safeContext),
        };
      }
      log("consent", "mesh_coordinator", `Consent granted for ${targetOrigin}.`);
    }

    invocations++;
    log("delegate", "mesh_coordinator", "Delegating fetch_peer_bundle + audit_mvp_spec → spec_auditor");

    let manifest = null, network = null, links = null, agentCard = null, corsOk = null;
    try {
      manifest = await this._safeFetchJson(`${siteBase}/agent-manifest.json`);
      corsOk = true;
      log("peer_fetch", "spec_auditor", `Loaded agent-manifest.json (${manifest.networks?.length || 0} network(s))`);
    } catch (err) {
      corsOk = isCrossOrigin ? false : null;
      log("peer_fetch", "spec_auditor", `Could not fetch agent-manifest.json: ${err.message}`, "error");
    }

    if (manifest?.networks?.[0]?.hocon) {
      const hoconRef = manifest.networks[0].hocon;
      const netUrl = new URL(hoconRef, siteBase.endsWith("/") ? siteBase : `${siteBase}/`).toString();
      try {
        network = await this._safeFetchJson(netUrl);
        log("peer_fetch", "spec_auditor", `Loaded network definition: ${hoconRef}`);
      } catch (err) {
        log("peer_fetch", "spec_auditor", `Network fetch failed: ${err.message}`, "error");
      }
    } else if (String(targetUrl).endsWith(".network.json")) {
      try {
        network = await this._safeFetchJson(targetUrl);
        corsOk = true;
        log("peer_fetch", "spec_auditor", `Loaded direct .network.json fallback.`);
      } catch (err) {
        log("peer_fetch", "spec_auditor", `Direct network fetch failed: ${err.message}`, "error");
      }
    }

    try {
      links = await this._safeFetchJson(`${siteBase}/links.json`);
      log("peer_fetch", "spec_auditor", "Loaded links.json peer map");
    } catch {
      log("peer_fetch", "spec_auditor", "links.json not published (optional)", "warn");
    }

    try {
      agentCard = await this._safeFetchJson(`${targetOrigin}/.well-known/agent-card.json`);
      log("peer_fetch", "spec_auditor", "Loaded /.well-known/agent-card.json");
    } catch {
      log("peer_fetch", "spec_auditor", "A2A agent-card.json absent (optional)", "warn");
    }

    const audit = auditMvpConformance({ siteBase, manifest, network, links, agentCard, corsOk });
    log("site_action", "spec_auditor", `audit_mvp_spec completed → ${audit.passes}/${audit.total} checks passed (${audit.score}%)`);

    invocations++;
    log("delegate", "mesh_coordinator", "Delegating render_mesh_graph → topology_mapper");
    const peerAgents = audit.networkSummary.agents || [];
    log("site_action", "topology_mapper", `Mapped ${peerAgents.length} peer agent(s) across ${isCrossOrigin ? "external" : "local"} trust boundary`);

    let synthesis = `Audit complete for ${siteBase}: scored ${audit.score}% (${audit.passes}/${audit.total} MVP Profile 0.3 checks passed). Detected ${peerAgents.length} agent(s): ${peerAgents.join(", ") || "none"}.`;
    if (this.llmConfig?.apiKey && this.llmConfig.provider !== "local-deterministic") {
      try {
        const llmText = await this.callByokLlm(
          "You are LinkWeave mesh_coordinator. Summarize this Open Agentic Web MVP 0.3 audit in 2 concise sentences.",
          JSON.stringify({ query, siteBase, score: audit.score, fails: audit.checks.filter((c) => c.status !== "pass") })
        );
        if (llmText) {
          synthesis = llmText;
          log("llm_synthesis", "mesh_coordinator", `Synthesized via BYOK (${this.llmConfig.provider})`);
        }
      } catch (err) {
        log("llm_synthesis", "mesh_coordinator", `BYOK LLM failed, used deterministic summary: ${err.message}`, "warn");
      }
    } else {
      log("llm_synthesis", "mesh_coordinator", "Used zero-key deterministic local planner (host_pays_llm: false)");
    }

    log("complete", "mesh_coordinator", `Finished in ${invocations} invocation(s) (limit ${this.maxInvocations})`);
    return {
      ok: true,
      blocked: false,
      siteBase,
      targetOrigin,
      isCrossOrigin,
      manifest,
      network,
      links,
      agentCard,
      audit,
      peerAgents,
      synthesis,
      trace,
      safeContextKeys: Object.keys(safeContext),
      invocations,
    };
  }
}
