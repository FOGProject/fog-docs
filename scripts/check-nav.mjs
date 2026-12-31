#!/usr/bin/env node
// Checks the sidebar order and the release pages. See VERSIONING.md.
//
// Every failure below is silent: the Quartz build does not warn about it.
//
//   1. The two nav-order tables drift apart. Reading order is encoded in both
//      quartz.config.yaml (Explorer sortFn) and prev-next-nav. The sortFn is a
//      string inside YAML, so they cannot share a module. When they disagree,
//      the sidebar and the Previous/Next links tell two different stories.
//   2. A release page that the sidebar shows, or that the "What's new" page
//      does not list.
//   3. A page inside a release folder. docs/1.9/ holds only its index.md. A
//      page there is not in the sidebar, so a reader never finds it.
//   4. A link to a page in the old docs/1.5/ or docs/1.6/ trees.
//   5. A page that lost its old "1.6/..." alias. Released FOG servers link to
//      those addresses. moved-1.6.json lists them.
//
// Usage:
//   node scripts/check-nav.mjs           # report, exit 1 on any failure
//   node scripts/check-nav.mjs --docs docs --quartz quartz
//
// Reads source files only -- no build required.

import { readFileSync, existsSync, statSync, readdirSync } from "node:fs"
import { join, relative } from "node:path"

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = args.indexOf(name)
  return i === -1 ? fallback : args[i + 1]
}
const DOCS = flag("--docs", "docs")
const QUARTZ = flag("--quartz", "quartz")

if (!existsSync(DOCS)) {
  console.error(`No docs directory at ${DOCS}.`)
  process.exit(2)
}

const read = (p) => readFileSync(p, "utf8")
const walk = (dir, out = []) => {
  if (!existsSync(dir)) return out
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (p.endsWith(".md")) out.push(p)
  }
  return out
}

const RELEASES = readdirSync(DOCS).filter((d) => /^\d+\.\d+$/.test(d))

const failures = []
const note = (kind, msg) => failures.push({ kind, msg })

// ---- 1. the two nav-order tables agree -----------------------------------

const cfgPath = join(QUARTZ, "quartz.config.yaml")
const pnnPath = join(QUARTZ, "local-plugins/prev-next-nav/dist/components/index.js")

if (!existsSync(cfgPath) || !existsSync(pnnPath)) {
  note("nav-tables", "could not find quartz.config.yaml and/or prev-next-nav")
} else {
  const cfg = read(cfgPath)
  const pnn = read(pnnPath)

  // Pull the JS literal that follows a marker, matching brackets so the end of
  // the literal is found rather than guessed from surrounding text. String
  // contents are skipped so a bracket inside a slug could never end it early.
  const literalAfter = (src, marker) => {
    const at = src.indexOf(marker)
    if (at < 0) return null
    const open = src.slice(at).search(/[[{]/)
    if (open < 0) return null
    const start = at + open
    const pairs = { "[": "]", "{": "}" }
    const stack = []
    let quote = null
    for (let i = start; i < src.length; i++) {
      const c = src[i]
      if (quote) {
        if (c === "\\") i++
        else if (c === quote) quote = null
        continue
      }
      if (c === '"' || c === "'" || c === "`") {
        quote = c
        continue
      }
      if (pairs[c]) stack.push(pairs[c])
      else if (c === "]" || c === "}") {
        if (stack.pop() !== c) return null
        if (!stack.length) {
          try {
            return Function(`"use strict";return (${src.slice(start, i + 1)})`)()
          } catch {
            return null
          }
        }
      }
    }
    return null
  }

  const cfgTop = literalAfter(cfg, "const topOrder = ")
  const pnnTop = literalAfter(pnn, "const TOP_ORDER = ")
  const cfgOrder = literalAfter(cfg, "const explicitOrder = ")
  const pnnOrder = literalAfter(pnn, "const EXPLICIT_ORDER = ")

  // The release pages are hidden from the sidebar by the Explorer's filterFn.
  // prev-next-nav must hide them too, or "Next" walks into a tree the reader
  // cannot see in the nav.
  const blockScalar = (key) => {
    const at = cfg.indexOf(`${key}: |`)
    if (at === -1) return null
    const out = []
    for (const line of cfg.slice(at + `${key}: |`.length).split("\n")) {
      if (line.trim() === "") {
        out.push("")
        continue
      }
      if (line.match(/^ */)[0].length < 8) break
      out.push(line.slice(8))
    }
    try {
      return Function(`"use strict";return (${out.join("\n")})`)()
    } catch {
      return null
    }
  }
  const pill = cfg.match(/^ *sections: (\[.*\])$/m)
  const sections = pill ? JSON.parse(pill[1]) : []
  for (const v of RELEASES) {
    if (!sections.includes(v)) note("release-pages", `the What's new pill does not list "${v}" (sections)`)
    if (cfgTop && !cfgTop.includes(v)) note("release-pages", `topOrder does not list "${v}"`)
  }

  const explorerFilter = blockScalar("filterFn")
  const pnnTrees = literalAfter(pnn, "const VERSION_TREES = ")

  if (explorerFilter) {
    const hiddenByExplorer = RELEASES.filter(
      (v) => !explorerFilter({ slugSegment: v, slugSegments: [v], isFolder: true, data: null, children: [] }),
    )
    for (const v of RELEASES.filter((v) => !hiddenByExplorer.includes(v))) {
      note("release-pages", `the sidebar shows docs/${v}/ -- add "${v}" to the Explorer filterFn`)
    }
    const hiddenByPrevNext = Array.isArray(pnnTrees) ? pnnTrees : []
    for (const v of hiddenByExplorer) {
      if (!hiddenByPrevNext.includes(v)) {
        note(
          "nav-tables",
          `the Explorer hides the ${v} tree from the sidebar, but prev-next-nav does not exclude it (VERSION_TREES)`,
        )
      }
    }
    for (const v of hiddenByPrevNext) {
      if (!hiddenByExplorer.includes(v)) {
        note(
          "nav-tables",
          `prev-next-nav excludes the ${v} tree, but the Explorer still shows it in the sidebar (filterFn)`,
        )
      }
    }
    if (explorerFilter({ slugSegment: "tags", slugSegments: ["tags"], isFolder: true, data: null, children: [] })) {
      note(
        "nav-tables",
        'the Explorer filterFn no longer excludes "tags" -- supplying a filterFn replaces the plugin default, so that exclusion has to be repeated',
      )
    }
  }

  if (!cfgTop || !pnnTop || !cfgOrder || !pnnOrder) {
    note(
      "nav-tables",
      "could not parse both nav-order tables -- the marker strings in this script may be stale",
    )
  } else {
    if (JSON.stringify(cfgTop) !== JSON.stringify(pnnTop)) {
      note(
        "nav-tables",
        `topOrder differs:\n    explorer:  ${JSON.stringify(cfgTop)}\n    prev-next: ${JSON.stringify(pnnTop)}`,
      )
    }
    const keys = [...new Set([...Object.keys(cfgOrder), ...Object.keys(pnnOrder)])].sort()
    for (const k of keys) {
      const a = cfgOrder[k]
      const b = pnnOrder[k]
      if (!a) note("nav-tables", `"${k}" is only in prev-next-nav`)
      else if (!b) note("nav-tables", `"${k}" is only in the Explorer sortFn`)
      else if (JSON.stringify(a) !== JSON.stringify(b))
        note("nav-tables", `"${k}" is ordered differently in the two tables`)
    }
  }
}

// ---- 2 & 3. the release pages --------------------------------------------

const whatsNewPath = join(DOCS, "whats-new.md")
const whatsNew = existsSync(whatsNewPath) ? read(whatsNewPath) : ""
for (const v of RELEASES) {
  if (!whatsNew.includes(`[[${v}/index`)) {
    note("release-pages", `docs/whats-new.md does not link to ${v}/index`)
  }
  for (const file of walk(join(DOCS, v))) {
    if (relative(join(DOCS, v), file) !== "index.md") {
      note("release-pages", `${file} belongs at its normal path, not in docs/${v}/`)
    }
  }
}

// ---- 4. links into the old version trees ---------------------------------

for (const file of walk(DOCS)) {
  for (const m of read(file).matchAll(/\[\[(1\.[56]\/[^\]|#\\]*)/g)) {
    if (m[1] !== "1.6/index") note("old-links", `${file}: [[${m[1]}]]`)
  }
}

// ---- 5. the old 1.6 addresses --------------------------------------------

const movedPath = "scripts/moved-1.6.json"
if (existsSync(movedPath)) {
  const aliases = new Set()
  for (const file of walk(DOCS)) {
    const front = read(file).match(/^---\r?\n([\s\S]*?)\r?\n---/)
    for (const m of (front ? front[1] : "").matchAll(/^\s+- (.+)$/gm)) aliases.add(m[1].trim())
  }
  for (const old of JSON.parse(read(movedPath))) {
    if (!aliases.has(old)) note("old-addresses", `no page has the alias ${old}`)
  }
}

// ---- report --------------------------------------------------------------

const LABEL = {
  "nav-tables": "Nav-order tables disagree (Explorer sortFn vs prev-next-nav)",
  "release-pages": "Release page problems",
  "old-addresses": "Old addresses that no longer resolve",
  "old-links": "Links into the old 1.5 and 1.6 trees",
}

for (const kind of Object.keys(LABEL)) {
  const rows = failures.filter((f) => f.kind === kind)
  if (!rows.length) continue
  console.log(`\n${LABEL[kind]} (${rows.length})`)
  for (const r of rows) console.log(`  ${r.msg}`)
}

console.log(failures.length ? `\n${failures.length} problem(s). See VERSIONING.md.` : "Navigation is consistent.")
process.exit(failures.length ? 1 : 0)
