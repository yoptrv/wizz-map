import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

test("reverse geocoding enforces auth and validation, caches results, and degrades on failure", async (t) => {
  const authHook = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === "@/app/lib/auth") return {
        url: "data:text/javascript,export async function getSession() { return process.env.WIZZMAP_TEST_NO_SESSION ? null : { role: 'surveyor' }; }",
        shortCircuit: true,
      };
      return nextResolve(specifier, context);
    },
  });
  t.after(() => authHook.deregister());
  const originalAgent = process.env.NOMINATIM_USER_AGENT;
  const originalEndpoint = process.env.NOMINATIM_REVERSE_URL;
  process.env.NOMINATIM_USER_AGENT = "WizzMaps-Test/1.0";
  process.env.NOMINATIM_REVERSE_URL = "https://nominatim.example/reverse";
  t.after(() => {
    if (originalAgent === undefined) delete process.env.NOMINATIM_USER_AGENT;
    else process.env.NOMINATIM_USER_AGENT = originalAgent;
    if (originalEndpoint === undefined) delete process.env.NOMINATIM_REVERSE_URL;
    else process.env.NOMINATIM_REVERSE_URL = originalEndpoint;
    delete process.env.WIZZMAP_TEST_NO_SESSION;
  });
  const { POST } = await import("@/app/api/reverse-geocode/route");
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  let mode = "success";
  const fetchMock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.hostname, "nominatim.example");
    assert.equal(url.searchParams.get("format"), "jsonv2");
    assert.equal(options.headers["Accept-Language"], "id");
    assert.equal(options.headers["User-Agent"], "WizzMaps-Test/1.0");
    if (mode === "error") throw new Error("Network error");
    if (mode === "http") return new Response("Service unavailable", { status: 503 });
    if (mode === "invalid") return Response.json({ error: "No data" });
    if (mode === "timeout") return new Promise((resolve, reject) => {
      options.signal.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
    });
    return Response.json({ display_name: "Jalan Mawar Raya, Tebet, Jakarta 12810" });
  });
  const request = (body = { latitude: -6.1, longitude: 106.1, photoAddress: "Jl Mawar Raya, Tebet, Jakarta 12810" }) => new Request("https://wizzmaps.example/api/reverse-geocode", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  process.env.WIZZMAP_TEST_NO_SESSION = "1";
  assert.equal((await POST(request())).status, 401);
  delete process.env.WIZZMAP_TEST_NO_SESSION;
  assert.equal((await POST(request({ latitude: -50, longitude: 106 }))).status, 400);
  let response = await POST(request());
  assert.equal(response.status, 200);
  assert.equal((await response.json()).matchStatus, "matched");
  response = await POST(request());
  assert.equal((await response.json()).matchStatus, "unchecked");
  now += 2000;
  response = await POST(request());
  assert.equal((await response.json()).matchStatus, "matched");
  assert.equal(fetchMock.mock.callCount(), 1);
  for (const failureMode of ["error", "http", "invalid", "timeout"]) {
    now += 2000;
    mode = failureMode;
    const originalTimeout = globalThis.setTimeout;
    const timerMock = t.mock.method(globalThis, "setTimeout", (callback, delay) => {
      assert.equal(delay, 5000);
      return originalTimeout(callback, 0);
    });
    response = await POST(request({ latitude: -6.2, longitude: 106.2 }));
    timerMock.mock.restore();
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.matchStatus, "unchecked");
    assert.equal(result.resolvedAddress, null);
  }
});
