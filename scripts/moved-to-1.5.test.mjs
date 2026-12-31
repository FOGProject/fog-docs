// Tests for quartz/scripts/moved-to-1.5.mjs, the redirects from the old 1.5
// addresses to the frozen 1.5 docs.

import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { oldPages, targetFor, writeStubs } from "../quartz/scripts/moved-to-1.5.mjs"

test("maps old paths and old permalinks", () => {
  assert.equal(targetFor("1.5"), "https://docs.fogproject.org/en/1.5/")
  assert.equal(targetFor("1.5/management/web/hosts"), "https://docs.fogproject.org/en/1.5/management/web/hosts/")
  assert.equal(targetFor("hosts-1.5"), "https://docs.fogproject.org/en/1.5/hosts-1.5/")
})

test("writes a redirect that keeps the #fragment for every old page", () => {
  const out = mkdtempSync(join(tmpdir(), "stubs-"))
  writeStubs(out)
  for (const old of oldPages()) {
    const html = readFileSync(join(out, old, "index.html"), "utf8")
    assert.ok(html.includes(`content="0; url=${targetFor(old)}"`), old)
    assert.match(html, /location\.replace/)
  }
  rmSync(out, { recursive: true, force: true })
})

test("refuses to replace a real page", () => {
  const out = mkdtempSync(join(tmpdir(), "stubs-"))
  mkdirSync(join(out, "hosts-1.5"))
  writeFileSync(join(out, "hosts-1.5", "index.html"), "real")
  assert.throws(() => writeStubs(out), /is a page of this site/)
  rmSync(out, { recursive: true, force: true })
})
