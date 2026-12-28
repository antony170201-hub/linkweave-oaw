export interface Env {
  ASSETS: Fetcher;
}

const PUBLIC_ARTIFACTS = new Set([
  "/agent-manifest.json",
  "/linkweave_mesh.network.json",
  "/links.json",
  "/.well-known/agent-card.json",
  "/runtime.js",
]);

const ARTIFACT_CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "public, max-age=300",
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === "OPTIONS" && (PUBLIC_ARTIFACTS.has(pathname) || pathname.startsWith("/api/"))) {
      return new Response(null, { status: 204, headers: ARTIFACT_CORS });
    }

    if (pathname === "/api/health" && request.method === "GET") {
      return new Response(
        JSON.stringify({
          ok: true,
          app: "LinkWeave",
          spec: "Worldwide Agentic Web MVP Profile 0.3",
          cors_artifacts: true,
          host_pays_llm: false,
          artifacts: Array.from(PUBLIC_ARTIFACTS),
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const assetResp = await env.ASSETS.fetch(request);
    if (PUBLIC_ARTIFACTS.has(pathname)) {
      const headers = new Headers(assetResp.headers);
      for (const [k, v] of Object.entries(ARTIFACT_CORS)) {
        headers.set(k, v);
      }
      if (pathname.endsWith(".json")) {
        headers.set("Content-Type", "application/json; charset=utf-8");
      } else if (pathname.endsWith(".js")) {
        headers.set("Content-Type", "application/javascript; charset=utf-8");
      }
      return new Response(assetResp.body, {
        status: assetResp.status,
        statusText: assetResp.statusText,
        headers,
      });
    }

    return assetResp;
  },
};
