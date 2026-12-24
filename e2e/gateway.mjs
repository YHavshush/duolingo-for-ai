// Stands in for Supabase's own gateway: sends /auth/v1 and /rest/v1 to the local services.
import http from "node:http";

const routes = { "/auth/v1": 9999, "/rest/v1": 3001 };

http
  .createServer((request, response) => {
    const cors = {
      "access-control-allow-origin": request.headers.origin ?? "*",
      "access-control-allow-headers": request.headers["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "access-control-expose-headers": "*",
    };
    if (request.method === "OPTIONS") return response.writeHead(204, cors).end();
    const prefix = Object.keys(routes).find((p) => request.url.startsWith(p));
    if (!prefix) return response.writeHead(404, cors).end();
    const headers = { ...request.headers };
    delete headers.host;
    // The publishable key is not a login; without one the request is anonymous.
    if (headers.authorization?.includes("sb_publishable")) delete headers.authorization;
    const upstream = http.request(
      { host: "127.0.0.1", port: routes[prefix], path: request.url.slice(prefix.length) || "/", method: request.method, headers },
      (answer) => {
        const kept = Object.entries(answer.headers).filter(([name]) => !name.startsWith("access-control"));
        response.writeHead(answer.statusCode, { ...Object.fromEntries(kept), ...cors });
        answer.pipe(response);
      },
    );
    upstream.on("error", () => response.writeHead(502, cors).end());
    request.pipe(upstream);
  })
  .listen(54321, "127.0.0.1");
