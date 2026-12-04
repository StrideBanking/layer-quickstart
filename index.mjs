import { randomUUID } from "node:crypto";

const baseUrl = (process.env.STRIDEBANKING_BASE_URL ?? "http://localhost:5080").replace(/\/+$/, "");

async function post(path, body, token) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-fapi-interaction-id": randomUUID(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} -> ${res.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

const { accessToken } = await post("/v1/oauth/token", {
  clientId: process.env.STRIDEBANKING_CLIENT_ID ?? "ob_sbx_demo",
  clientSecret: process.env.STRIDEBANKING_CLIENT_SECRET ?? "sbx_secret_01",
  grantType: "client_credentials",
});

const enrolled = await post("/v1/layer/passports/enroll", {
  phoneNumber: "+201001234567",
  fullName: "Ahmed Mohamed",
  email: "ahmed@fintech.eg",
  bankCode: "NBE",
}, accessToken);

const session = await post("/v1/layer/sessions/check", {
  phoneNumber: "+201001234567",
  deviceTrustScore: 92,
}, accessToken);

const sessionId = session.sessionId || session.id;
const verified = sessionId
  ? await post(`/v1/layer/sessions/${sessionId}/verify-and-get`, { otpCode: "123456" }, accessToken).catch((e) => ({
      skipped: true,
      reason: e.message,
    }))
  : null;

const simulated = await post("/v1/sandbox/layer/simulate", {
  phoneNumber: "+201001234567",
  scenario: "LAYER_READY",
}, accessToken).catch((e) => ({ skipped: true, reason: e.message }));

console.log(JSON.stringify({ enrolled, session, verified, simulated }, null, 2));
