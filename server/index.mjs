import http from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.SERVER_PORT || 5004);
const BASE_URL = (process.env.STRIDEBANKING_BASE_URL || "http://localhost:5080").replace(/\/+$/, "");
const CLIENT_ID = process.env.STRIDEBANKING_CLIENT_ID || "ob_sbx_demo";
const CLIENT_SECRET = process.env.STRIDEBANKING_CLIENT_SECRET || "sbx_secret_01";

let cachedToken = null;

async function obRequest(apiPath, { method = "GET", body, token } = {}) {
  const res = await fetch(`${BASE_URL}${apiPath}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-fapi-interaction-id": randomUUID(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(json?.detail || json?.title || json?.message || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return json;
}

async function ensureToken() {
  if (cachedToken) return cachedToken;
  const res = await obRequest("/v1/oauth/token", {
    method: "POST",
    body: { clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, grantType: "client_credentials" },
  });
  cachedToken = res.accessToken;
  return cachedToken;
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
  });
  res.end(JSON.stringify(payload));
}

async function readJson(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

http
  .createServer(async (req, res) => {
    if (req.method === "OPTIONS") return sendJson(res, 204, {});
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const route = url.pathname;

    try {
      if (req.method === "GET" && route === "/api/health") {
        return sendJson(res, 200, { ok: true, baseUrl: BASE_URL });
      }

      if (req.method === "POST" && route === "/api/layer/enroll") {
        const body = await readJson(req);
        const token = await ensureToken();
        const enrolled = await obRequest("/v1/layer/passports/enroll", {
          method: "POST",
          token,
          body: {
            phoneNumber: body.phoneNumber || "+201001234567",
            fullName: body.fullName || "Ahmed Mohamed",
            email: body.email || "ahmed@fintech.eg",
            bankCode: body.bankCode || "NBE",
          },
        });
        return sendJson(res, 200, enrolled);
      }

      if (req.method === "POST" && route === "/api/layer/check") {
        const body = await readJson(req);
        const token = await ensureToken();
        const check = await obRequest("/v1/layer/sessions/check", {
          method: "POST",
          token,
          body: {
            phoneNumber: body.phoneNumber,
            ...(body.dateOfBirth ? { dateOfBirth: body.dateOfBirth } : {}),
            deviceTrustScore: Number(body.deviceTrustScore ?? 92),
          },
        });
        return sendJson(res, 200, check);
      }

      if (req.method === "POST" && route === "/api/layer/verify") {
        const { sessionId, otpCode = "123456" } = await readJson(req);
        if (!sessionId) return sendJson(res, 400, { error: "sessionId is required" });
        const token = await ensureToken();
        const result = await obRequest(`/v1/layer/sessions/${sessionId}/verify-and-get`, {
          method: "POST",
          token,
          body: { otpCode },
        });
        return sendJson(res, 200, result);
      }

      if (req.method === "POST" && route === "/api/layer/simulate") {
        const body = await readJson(req);
        const token = await ensureToken();
        const sim = await obRequest("/v1/sandbox/layer/simulate", {
          method: "POST",
          token,
          body: {
            phoneNumber: body.phoneNumber || "+201001234567",
            scenario: body.scenario || "LAYER_READY",
          },
        });
        return sendJson(res, 200, sim);
      }

      sendJson(res, 404, { error: `Unknown route: ${route}` });
    } catch (err) {
      sendJson(res, err.status || 500, { error: err.message || "Server error" });
    }
  })
  .listen(PORT, () => {
    console.log(`StrideBanking Layer Quickstart server listening on http://localhost:${PORT}`);
    console.log(`Target StrideBanking API: ${BASE_URL}`);
  });
