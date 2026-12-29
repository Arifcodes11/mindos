import assert from "node:assert/strict";
import { test } from "node:test";

// Node 22.18+ strips erasable TypeScript types, so the pure helpers in
// src/lib/client.ts can be smoke-tested without a test framework.
import { formatDate, parseTags } from "../src/lib/client.ts";

test("parseTags normalises, de-duplicates and caps tags", () => {
  assert.deepEqual(parseTags("#React, nextjs react  TypeScript"), [
    "react",
    "nextjs",
    "typescript",
  ]);
  assert.deepEqual(parseTags("   "), []);
});

test("formatDate renders a human date", () => {
  assert.match(formatDate("2026-01-15T00:00:00.000Z"), /2026/);
});
