import { test } from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit, checkUserIpRateLimit, reserveLoginAttempt, releaseLoginAttempt } from "@/app/lib/rate-limit";

test("request limiter expires and isolates keys", () => {
  assert.equal(checkRateLimit("test:first", 1, 1000, 1000).allowed, true);
  assert.deepEqual(checkRateLimit("test:first", 1, 1000, 1001), { allowed: false, retryAfter: 1 });
  assert.equal(checkRateLimit("test:second", 1, 1000, 1001).allowed, true);
  assert.equal(checkRateLimit("test:first", 1, 1000, 2000).allowed, true);
});
test("limits an account across IP changes and an IP across accounts", () => {
  assert.equal(checkUserIpRateLimit("test", "a", "ip1", 1, 1000).allowed, true);
  assert.equal(checkUserIpRateLimit("test", "a", "ip2", 1, 1000).allowed, false);
  assert.equal(checkUserIpRateLimit("test", "b", "ip1", 1, 1000).allowed, false);
});
test("preserves five-failure login behavior and releases successful attempts", () => {
  for (let i = 0; i < 5; i++) assert.equal(reserveLoginAttempt("test-login").allowed, true);
  assert.equal(reserveLoginAttempt("test-login").allowed, false);
  releaseLoginAttempt("test-login");
  assert.equal(reserveLoginAttempt("test-login").allowed, true);
});
