import { test } from "node:test"
import assert from "node:assert/strict"
import vm from "node:vm"
import { addAnchorGuard, addRedirectScript } from "../quartz/scripts/redirect-stub.mjs"

const stub = (url) =>
  `<!DOCTYPE html>\n<html>\n<head>\n<meta charset="utf-8">\n` +
  `<meta http-equiv="refresh" content="0; url=${url}">\n</head>\n</html>\n`

// Run the injected script and return where it sends the browser.
function follow(html, search, hash) {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1]
  let went
  vm.runInNewContext(script, { location: { search, hash, replace: (u) => (went = u) } })
  return went
}

test("keeps the query and the fragment", () => {
  const out = addRedirectScript(stub("../kb/page/"))
  assert.equal(follow(out, "?a=1", "#https"), "../kb/page/?a=1#https")
  assert.equal(follow(out, "", ""), "../kb/page/")
})

test("puts the script before the meta and keeps the meta", () => {
  const out = addRedirectScript(stub("../kb/page/"))
  assert.ok(out.indexOf("<script>") < out.indexOf('http-equiv="refresh"'))
  assert.ok(out.includes('content="0; url=../kb/page/"'))
})

test("a target that already has a hash", () => {
  const out = addRedirectScript(stub("../kb/page/#old"))
  assert.equal(follow(out, "", ""), "../kb/page/#old")
  assert.equal(follow(out, "?a=1", ""), "../kb/page/?a=1#old")
  assert.equal(follow(out, "", "#new"), "../kb/page/#new")
})

test("a target cannot close the script element", () => {
  const out = addRedirectScript(stub("</script><b>"))
  assert.equal(out.match(/<\/script>/g).length, 2) // the injected one, and the meta attribute
  assert.equal(follow(out, "", ""), "</script><b>")
})

test("leaves a page with no refresh alone", () => {
  const page = "<html><head><title>x</title></head><body></body></html>"
  assert.equal(addRedirectScript(page), page)
})

// The explorer scrolls the window to its active entry unless this key is set.
function guard(hash, saved) {
  const store = saved === null ? {} : { explorerScrollTop: saved }
  const script = addAnchorGuard("<html><head></head></html>").match(/<script>([\s\S]*?)<\/script>/)[1]
  vm.runInNewContext(script, {
    location: { hash },
    sessionStorage: {
      getItem: (k) => store[k] ?? null,
      setItem: (k, v) => (store[k] = v),
    },
  })
  return store.explorerScrollTop
}

test("saves a sidebar position only for a first visit with a fragment", () => {
  assert.equal(guard("#https", null), "0")
  assert.equal(guard("", null), undefined)
  assert.equal(guard("#https", "120"), "120")
})
