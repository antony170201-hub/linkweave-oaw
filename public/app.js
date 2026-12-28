import { AgenticBrowserRuntime } from "/runtime.js";

function esc(s) {
  return String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

let llmConfig = { provider: "local-deterministic", apiKey: "", model: "" };

function askConsent({ origin, url, purpose }) {
  return new Promise((resolve) => {
    const modal = document.getElementById("consent-modal");
    document.getElementById("consent-desc").textContent = purpose;
    document.getElementById("consent-origin").textContent = origin;
    document.getElementById("consent-url").textContent = url;
    modal.classList.remove("hidden");

    const done = (ok) => {
      modal.classList.add("hidden");
      document.getElementById("consent-allow").onclick = null;
      document.getElementById("consent-deny").onclick = null;
      resolve(ok);
    };
    document.getElementById("consent-allow").onclick = () => done(true);
    document.getElementById("consent-deny").onclick = () => done(false);
  });
}

function getRuntime() {
  return new AgenticBrowserRuntime({
    origin: location.origin,
    onConsentRequired: askConsent,
    llmConfig,
  });
}

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${name}`));
}

function addMsg(role, who, text) {
  const log = document.getElementById("chat-log");
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.innerHTML = `<div class="who">${esc(who)}</div><div>${esc(text)}</div>`;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

function renderTopology(res) {
  const box = document.getElementById("topology-svg");
  const isPeer = res?.isCrossOrigin;
  const peerName = isPeer ? new URL(res.siteBase).hostname.slice(0, 22) : "local: linkweave_mesh";
  const peerAgents = (res?.peerAgents || []).slice(0, 3);
  const peerStatus = res?.blocked ? "DENIED" : res?.audit ? `${res.audit.score}% PASS` : "READY";
  const peerStroke = res?.blocked ? "#f43f5e" : isPeer ? "#38bdf8" : "#10b981";

  const peerNodes = isPeer
    ? peerAgents.length
      ? peerAgents
          .map((a, i) => `<rect x="366" y="${78 + i * 52}" width="178" height="36" rx="8" fill="#0f233a" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="455" y="${100 + i * 52}" font-size="11" font-family="ui-monospace,monospace" fill="#e0f2fe" text-anchor="middle">${esc(a.slice(0, 22))}</text>`)
          .join("")
      : `<rect x="366" y="102" width="178" height="44" rx="8" fill="#2a121b" stroke="#f43f5e" stroke-width="1.5"/>
         <text x="455" y="128" font-size="11" font-family="ui-monospace,monospace" fill="#fda4af" text-anchor="middle">${esc(peerStatus)}</text>`
    : `<rect x="366" y="96" width="178" height="58" rx="10" fill="#0c2920" stroke="#10b981" stroke-width="1.5"/>
       <text x="455" y="122" font-size="11" font-weight="700" fill="#6ee7b7" text-anchor="middle">MVP Profile 0.3</text>
       <text x="455" y="139" font-size="10.5" font-family="ui-monospace,monospace" fill="#a7f3d0" text-anchor="middle">${esc(peerStatus)}</text>`;

  box.innerHTML = `<svg viewBox="0 0 580 250" width="100%" height="236" role="img" aria-label="Agent mesh topology">
    <rect x="14" y="18" width="290" height="214" rx="12" fill="rgba(99,102,241,0.06)" stroke="#4f46e5" stroke-dasharray="5,4"/>
    <text x="28" y="38" font-size="10" font-weight="700" fill="#a5b4fc" font-family="ui-monospace,monospace">LOCAL ORIGIN · LINKWEAVE RUNTIME</text>
    <rect x="34" y="58" width="250" height="40" rx="9" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.8"/>
    <text x="159" y="82" font-size="12" font-weight="700" font-family="ui-monospace,monospace" fill="#fff" text-anchor="middle">mesh_coordinator (front)</text>
    <line x1="110" y1="98" x2="96" y2="140" stroke="#818cf8" stroke-width="1.6"/>
    <line x1="210" y1="98" x2="220" y2="140" stroke="#818cf8" stroke-width="1.6"/>
    <rect x="28" y="140" width="124" height="44" rx="8" fill="#16203a" stroke="#10b981" stroke-width="1.5"/>
    <text x="90" y="160" font-size="11" font-family="ui-monospace,monospace" fill="#6ee7b7" text-anchor="middle">spec_auditor</text>
    <text x="90" y="175" font-size="9.5" fill="#94a3b8" text-anchor="middle">audit_mvp_spec</text>
    <rect x="164" y="140" width="128" height="44" rx="8" fill="#16203a" stroke="#38bdf8" stroke-width="1.5"/>
    <text x="228" y="160" font-size="11" font-family="ui-monospace,monospace" fill="#7dd3fc" text-anchor="middle">topology_mapper</text>
    <text x="228" y="175" font-size="9.5" fill="#94a3b8" text-anchor="middle">render_mesh_graph</text>
    <text x="159" y="214" font-size="9.5" fill="#64748b" text-anchor="middle">private_context: deny-by-default · max_depth=4</text>

    <line x1="284" y1="78" x2="366" y2="124" stroke="${peerStroke}" stroke-width="2" stroke-dasharray="${isPeer ? "4,3" : "none"}"/>
    <text x="326" y="88" font-size="9" font-family="ui-monospace,monospace" fill="${peerStroke}" text-anchor="middle">${isPeer ? "CORS" : "SELF"}</text>

    <rect x="348" y="18" width="216" height="214" rx="12" fill="rgba(56,189,248,0.05)" stroke="${peerStroke}" stroke-dasharray="5,4"/>
    <text x="456" y="38" font-size="10" font-weight="700" fill="${peerStroke}" font-family="ui-monospace,monospace" text-anchor="middle">${isPeer ? "EXTERNAL PEER ORIGIN" : "VERIFIED SELF ARTIFACTS"}</text>
    <text x="456" y="56" font-size="10" fill="#94a3b8" text-anchor="middle">${esc(peerName)}</text>
    ${peerNodes}
  </svg>`;
}

function renderTrace(trace = []) {
  document.getElementById("trace-count").textContent = `${trace.length} step${trace.length === 1 ? "" : "s"}`;
  document.getElementById("trace-list").innerHTML = trace
    .map(
      (r) => `<div class="tr-row ${esc(r.status)}">
        <span class="tr-t">${esc(r.t)}</span>
        <span class="tr-ag">${esc(r.agent)}</span>
        <span>${esc(r.detail)}</span>
      </div>`
    )
    .join("");
}

function renderAudit(res) {
  if (!res?.audit) return;
  const { audit, siteBase, manifest, network } = res;
  document.getElementById("audit-target-label").textContent = `Target: ${siteBase}`;
  document.getElementById("audit-big-score").textContent = `${audit.score}% (${audit.passes}/${audit.total})`;
  document.getElementById("mesh-score-badge").textContent = `${audit.passes} / ${audit.total} PASS`;
  document.getElementById("mesh-score-badge").className = `badge ${audit.fails === 0 ? "emerald" : audit.score >= 70 ? "warn" : "fail"}`;

  document.getElementById("audit-table").innerHTML = audit.checks
    .map(
      (c) => `<div class="aud-row">
        <div><strong>${esc(c.label)}</strong><span>${esc(c.detail)}</span></div>
        <span class="badge ${c.status === "pass" ? "emerald" : c.status === "warn" ? "warn" : "fail"}">${c.status.toUpperCase()}</span>
      </div>`
    )
    .join("");

  document.getElementById("raw-json-box").textContent = JSON.stringify(
    { manifest: manifest || null, network: network || null },
    null,
    2
  ).slice(0, 14000);
}

async function executeAudit(targetUrl, labelText) {
  addMsg("user", "visitor", labelText || `Audit Open Agentic Web site: ${targetUrl}`);
  const rt = getRuntime();
  try {
    const res = await rt.runAuditWorkflow({
      targetUrl,
      query: labelText || `Audit ${targetUrl}`,
      privateContext: { demo_private_token: "never-forwarded" },
    });
    renderTrace(res.trace);
    renderTopology(res);
    if (res.blocked) {
      addMsg("agent", "mesh_coordinator", res.message);
    } else {
      renderAudit(res);
      addMsg("agent", "mesh_coordinator", res.synthesis);
    }
  } catch (err) {
    addMsg("agent", "mesh_coordinator", `Runtime failed closed: ${err.message}`);
  }
}

document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
document.querySelectorAll(".qp-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll(".qp-btn").forEach((x) => x.classList.remove("active"));
    btn.classList.add("active");
    switchTab("mesh");
    executeAudit(btn.dataset.target, btn.dataset.label);
  })
);

document.getElementById("chat-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const inp = document.getElementById("chat-input");
  const val = inp.value.trim();
  if (!val) return;
  inp.value = "";
  const urlMatch = val.match(/https?:\/\/[^\s]+/i);
  executeAudit(urlMatch ? urlMatch[0] : location.origin, val);
});

document.getElementById("auditor-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const u = document.getElementById("auditor-url").value.trim();
  if (u) executeAudit(u, `Spec Audit: ${u}`);
});

document.getElementById("save-llm-btn").addEventListener("click", () => {
  const provider = document.getElementById("llm-provider").value;
  const apiKey = document.getElementById("llm-key").value.trim();
  llmConfig = { provider, apiKey, model: "" };
  document.getElementById("active-llm-badge").textContent =
    provider === "local-deterministic" ? "Local Deterministic" : `BYOK: ${provider}`;
  const m = document.getElementById("llm-saved-msg");
  m.classList.remove("hidden");
  setTimeout(() => m.classList.add("hidden"), 2500);
});

// Auto-run self-audit on load
executeAudit(location.origin, "Self-audit LinkWeave MVP Profile 0.3 conformance");
