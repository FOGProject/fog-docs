// The FOG 1.5 pages left this site for their own Read the Docs version,
// /en/1.5/. A Quartz alias can only point inside its own site, so write the
// redirect pages for the old addresses here. moved-to-1.5.json lists them: the
// old paths (1.5/management/web/hosts) and the old permalinks (hosts-1.5).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { addRedirectScript } from "./redirect-stub.mjs"

const SITE = "https://docs.fogproject.org/en/1.5/"

export function oldPages() {
  return JSON.parse(readFileSync(new URL("./moved-to-1.5.json", import.meta.url), "utf8"))
}

export function targetFor(old) {
  const page = old.replace(/^1\.5(\/|$)/, "")
  return page === "" ? SITE : `${SITE}${page}/`
}

export function writeStubs(outDir) {
  for (const old of oldPages()) {
    const file = path.join(outDir, old, "index.html")
    if (existsSync(file)) throw new Error(`moved-to-1.5: ${old} is a page of this site`)
    const url = targetFor(old)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(
      file,
      addRedirectScript(
        `<!DOCTYPE html>\n<html lang="en-us">\n<head>\n<title>Moved to the FOG 1.5 docs</title>\n` +
          `<link rel="canonical" href="${url}">\n<meta name="robots" content="noindex">\n<meta charset="utf-8">\n` +
          `<meta http-equiv="refresh" content="0; url=${url}">\n</head>\n` +
          `<body><a href="${url}">This page is in the FOG 1.5 docs.</a></body>\n</html>\n`,
      ),
    )
  }
}
