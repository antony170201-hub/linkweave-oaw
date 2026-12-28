import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateNetworkGraph, auditMvpConformance, stripPrivateContext, AgenticBrowserRuntime } from "../public/runtime.js";

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf-8"));

test("LinkWeave public artifacts pass 100% MVP Profile 0.3 conformance", () => {
  const manifest = readJson("public/agent-manifest.json");
  const network = readJson("public/linkweave_mesh.network.json");
  const links = readJson("public/links.json");
  const card = readJson("public/.well-known/agent-card.json");

  const netRes = validateNetworkGraph(network);
  assert.equal(netRes.valid, true, netRes.errors.join("; "));
  assert.equal(netRes.frontMan, "mesh_coordinator");
  assert.equal(netRes.agents.length, 3);

  const audit = auditMvpConformance({
    siteBase: "https://linkweave-oaw.gabrielvalle.workers.dev",
    manifest,
    network,
    links,
    agentCard: card,
    corsOk: true,
  });
  assert.equal(audit.fails, 0);
  assert.equal(audit.score, 100);
});

test("validateNetworkGraph rejects duplicate names and invalid front_man", () => {
  const bad = validateNetworkGraph({
    metadata: { front_man: "ghost_agent" },
    tools: [
      { name: "dup", function: { description: "one" } },
      { name: "dup", function: { description: "two" } },
    ],
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.some((e) => e.includes("Duplicate")));
  assert.ok(bad.errors.some((e) => e.includes("ghost_agent")));
});

test("cross-origin private context is deny-by-default stripped and consent denial fails closed", async () => {
  assert.deepEqual(stripPrivateContext({ secret_key: "abc", email: "x@y.com" }, []), {});
  assert.deepEqual(stripPrivateContext({ secret_key: "abc", lang: "en" }, ["lang"]), { lang: "en" });

  let fetchCalled = false;
  const rt = new AgenticBrowserRuntime({
    origin: "https://linkweave-oaw.gabrielvalle.workers.dev",
    onConsentRequired: async () => false,
    fetchImpl: async () => {
      fetchCalled = true;
      throw new Error("Should never fetch without consent");
    },
  });

  const res = await rt.runAuditWorkflow({
    targetUrl: "https://montbaga.github.io/agent-customs/agent_customs",
    query: "Audit peer",
    privateContext: { api_key: "sk-secret" },
  });
  assert.equal(res.blocked, true);
  assert.equal(fetchCalled, false);
  assert.deepEqual(res.safeContextKeys, []);
});

test("AgenticBrowserRuntime executes complete 3-agent loop within execution bounds", async () => {
  const fixtures = {
    "https://linkweave-oaw.gabrielvalle.workers.dev/agent-manifest.json": readJson("public/agent-manifest.json"),
    "https://linkweave-oaw.gabrielvalle.workers.dev/linkweave_mesh.network.json": readJson("public/linkweave_mesh.network.json"),
    "https://linkweave-oaw.gabrielvalle.workers.dev/links.json": readJson("public/links.json"),
    "https://linkweave-oaw.gabrielvalle.workers.dev/.well-known/agent-card.json": readJson("public/.well-known/agent-card.json"),
  };
  const rt = new AgenticBrowserRuntime({
    origin: "https://linkweave-oaw.gabrielvalle.workers.dev",
    fetchImpl: async (url) => ({
      ok: url in fixtures,
      status: url in fixtures ? 200 : 404,
      json: async () => fixtures[url],
    }),
  });
  const res = await rt.runAuditWorkflow({
    targetUrl: "https://linkweave-oaw.gabrielvalle.workers.dev",
    query: "Self-audit LinkWeave",
  });
  assert.equal(res.ok, true);
  assert.equal(res.audit.score, 100);
  assert.equal(res.peerAgents.length, 3);
  assert.ok(res.invocations <= 12);
});
