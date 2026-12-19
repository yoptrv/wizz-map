import { test } from "node:test";
import assert from "node:assert/strict";
import { requestAuth } from "@/app/lib/auth-client";

const input = { username: "test-user", password: "test-password" };

test("login and logout work without AbortSignal.timeout", async (t) => {
  const originalTimeout = Object.getOwnPropertyDescriptor(AbortSignal, "timeout");
  Object.defineProperty(AbortSignal, "timeout", {
    configurable: true,
    value: undefined,
  });
  t.after(() => {
    if (originalTimeout) Object.defineProperty(AbortSignal, "timeout", originalTimeout);
    else Reflect.deleteProperty(AbortSignal, "timeout");
  });
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ success: true }),
  );

  await requestAuth("login", input);
  await requestAuth("logout");

  assert.equal(fetchMock.mock.callCount(), 2);
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url, "/api/auth/login");
  assert.equal(options?.method, "POST");
  assert.deepEqual(JSON.parse(String(options?.body)), input);
  assert.equal(options?.signal?.aborted, false);
});

test("auth distinguishes server rejection, invalid response, and network failure", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ message: "Username atau kata sandi salah." }, { status: 401 }),
  );
  await assert.rejects(requestAuth("login", input), /kata sandi salah/);
  await requestAuth("logout");

  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", async () =>
    new Response("<html>Gateway timeout</html>", { status: 504 }),
  );
  await assert.rejects(requestAuth("login", input), /HTTP 504/);

  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", async () => {
    throw new TypeError("Failed to fetch");
  });
  await assert.rejects(requestAuth("login", input), /Tidak dapat terhubung/);
});

test("auth aborts an unresponsive request when the timeout expires", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.mock.method(globalThis, "fetch", async (_url: RequestInfo | URL, options?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      options?.signal?.addEventListener("abort", () => {
        reject(new DOMException("Aborted", "AbortError"));
      });
    }),
  );

  const result = assert.rejects(requestAuth("login", input), /terlalu lama merespons/);
  t.mock.timers.tick(20_000);
  await result;
});
