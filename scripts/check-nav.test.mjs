// Tests for scripts/check-nav.mjs.
//
// Run with: node --test "scripts/*.test.mjs"
//
// Each case builds a miniature repo and runs the real script over it. What
// matters about this script is that it FAILS on each silent breakage, so every
// case below pins one of those.

import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs"
import { join, dirname } from "node:path"
import { tmpdir } from "node:os"
import { fileURLToPath } from "node:url"

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "check-nav.mjs")

const write = (root, rel, body) => {
  const p = join(root, rel)
  mkdirSync(dirname(p), { recursive: true })
  writeFileSync(p, body)
}

const NAV_ORDER = { "management/web": ["plugins"] }
const TOP_ORDER = ["installation", "management", "kb", "development", "1.6", "1.7"]

// A repo where everything is correct. Individual tests mutate one thing.
const makeRepo = (opts = {}) => {
  const root = mkdtempSync(join(tmpdir(), "nav-"))
  const {
    navOrder = NAV_ORDER,
    topOrder = TOP_ORDER,
    filterTags = true,
    hidden = ["1.6", "1.7"],
    versionTrees = ["1.6", "1.7"],
    listed = ["1.6", "1.7"],
    sections = ["1.6", "1.7"],
    link = "[[management/web/plugins|Plugins]]",
  } = opts

  for (const v of ["1.6", "1.7"]) write(root, `docs/${v}/index.md`, `# FOG ${v} Changes\n`)
  write(root, "docs/whats-new.md", listed.map((v) => `[[${v}/index|${v}]]\n`).join(""))
  write(root, "docs/management/web/plugins.md", "# Plugins\n")
  write(root, "docs/management/web/hosts.md", `# Hosts\n\n${link}\n`)

  write(
    root,
    "quartz/quartz.config.yaml",
    [
      "plugins:",
      `          sections: ${JSON.stringify(sections)}`,
      "  - source: explorer",
      "    options:",
      "      filterFn: |",
      "        (node) => {",
      ...(filterTags ? ['          if (node.slugSegment === "tags") return false'] : []),
      "          if (node.slugSegments.length === 1) {",
      `            if (${hidden.map((v) => `node.slugSegment === "${v}"`).join(" || ")}) return false`,
      "          }",
      "          return true",
      "        }",
      "      sortFn: |",
      "        (a, b) => {",
      `          const topOrder = ${JSON.stringify(topOrder)}`,
      `          const explicitOrder = ${JSON.stringify(NAV_ORDER)}`,
      "        }",
      "",
    ].join("\n"),
  )
  write(
    root,
    "quartz/local-plugins/prev-next-nav/dist/components/index.js",
    [
      `const VERSION_TREES = ${JSON.stringify(versionTrees)}`,
      `const TOP_ORDER = ${JSON.stringify(topOrder)}`,
      `const EXPLICIT_ORDER = ${JSON.stringify(navOrder)}`,
      "",
      "class TrieNode {}",
      "",
    ].join("\n"),
  )
  return root
}

const run = (root) => {
  try {
    return { code: 0, out: execFileSync(process.execPath, [SCRIPT], { cwd: root, encoding: "utf8" }) }
  } catch (e) {
    return { code: e.status, out: e.stdout ?? "" }
  }
}

const cleanup = (root) => rmSync(root, { recursive: true, force: true })

test("passes on a correct repo", () => {
  const root = makeRepo()
  const { code, out } = run(root)
  assert.equal(code, 0, out)
  assert.match(out, /Navigation is consistent/)
  cleanup(root)
})

test("fails when the What's new page does not list a release", () => {
  const root = makeRepo({ listed: ["1.6"] })
  const { code, out } = run(root)
  assert.equal(code, 1)
  assert.match(out, /does not link to 1\.7\/index/)
  cleanup(root)
})

test("fails when the sidebar shows a release folder", () => {
  const root = makeRepo({ hidden: ["1.6"], versionTrees: ["1.6"] })
  const { code, out } = run(root)
  assert.equal(code, 1)
  assert.match(out, /the sidebar shows docs\/1\.7\//)
  cleanup(root)
})

test("fails when the pill or the order does not list a release", () => {
  const root = makeRepo({ sections: ["1.6"], topOrder: TOP_ORDER.slice(0, -1) })
  const { code, out } = run(root)
  assert.equal(code, 1)
  assert.match(out, /pill does not list "1\.7"/)
  assert.match(out, /topOrder does not list "1\.7"/)
  cleanup(root)
})

test("fails when a page loses its old 1.6 alias", () => {
  const root = makeRepo()
  write(root, "scripts/moved-1.6.json", '["1.6/management/web/plugins"]')
  assert.match(run(root).out, /no page has the alias 1\.6\/management\/web\/plugins/)
  write(root, "docs/management/web/plugins.md", "---\ntitle: P\naliases:\n    - 1.6/management/web/plugins\n---\n")
  assert.equal(run(root).code, 0)
  cleanup(root)
})

test("fails on a page inside a release folder", () => {
  const root = makeRepo()
  write(root, "docs/1.6/management/web/hosts.md", "# Hosts\n")
  const { code, out } = run(root)
  assert.equal(code, 1)
  assert.match(out, /belongs at its normal path/)
  cleanup(root)
})

test("fails on a link into an old version tree", () => {
  for (const link of ["[[1.6/management/web/plugins|P]]", "[[1.5/index|P]]"]) {
    const root = makeRepo({ link })
    const { code, out } = run(root)
    assert.equal(code, 1)
    assert.match(out, /Links into the old 1\.5 and 1\.6 trees/)
    cleanup(root)
  }
})

test("fails when the two nav-order tables disagree", () => {
  const root = makeRepo({ navOrder: { "management/web": ["plugins", "hosts"] } })
  const { code, out } = run(root)
  assert.equal(code, 1)
  assert.match(out, /Nav-order tables disagree/)
  assert.match(out, /"management\/web" is ordered differently/)
  cleanup(root)
})

test("fails when only one table lists a directory", () => {
  const root = makeRepo({ navOrder: { "management/web": ["plugins"], "kb/reference": ["hardware"] } })
  const { code, out } = run(root)
  assert.equal(code, 1)
  assert.match(out, /"kb\/reference" is only in prev-next-nav/)
  cleanup(root)
})

test("fails when prev-next-nav does not hide a tree the Explorer hides", () => {
  const root = makeRepo({ versionTrees: ["1.6"] })
  const { code, out } = run(root)
  assert.equal(code, 1)
  assert.match(out, /Explorer hides the 1\.7 tree .* but prev-next-nav does not exclude it/)
  cleanup(root)
})

test("fails when the Explorer filterFn drops the tags exclusion", () => {
  const root = makeRepo({ filterTags: false })
  const { code, out } = run(root)
  assert.equal(code, 1)
  assert.match(out, /no longer excludes "tags"/)
  cleanup(root)
})

test("exits 2 when there is no docs directory", () => {
  const root = mkdtempSync(join(tmpdir(), "vsplit-empty-"))
  const { code } = run(root)
  assert.equal(code, 2)
  cleanup(root)
})
