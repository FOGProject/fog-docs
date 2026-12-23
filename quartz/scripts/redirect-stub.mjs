// An alias redirect stub is a meta refresh, and a meta refresh drops the
// #fragment (and any query). Released FOG servers link to headings on pages
// that have moved, so add a script that carries both over. It goes BEFORE the
// meta so it runs first; the meta stays as the no-script fallback.
const META_REFRESH = /<meta http-equiv="refresh" content="0;\s*url=([^"]*)">/

export function addRedirectScript(html) {
  const head = html.match(/<head[^>]*>[\s\S]*?<\/head>/)
  const meta = head && head[0].match(META_REFRESH)
  if (!meta) return html
  // JSON.stringify leaves "<" alone, and "</script>" would end the element.
  const target = JSON.stringify(meta[1]).replace(/</g, "\\u003c")
  const script =
    `<script>(function(t){var h=location.hash;` +
    // The visitor's fragment wins. Without one, keep the target's own.
    `if(h)t=t.split("#")[0];` +
    `var p=t.split("#");` +
    `location.replace(p[0]+location.search+(h||(p[1]?"#"+p[1]:"")))})(${target})</script>\n`
  return html.replace(meta[0], () => script + meta[0])
}

// Landing on an #anchor is not enough on a page that is in the sidebar. On a
// first visit the explorer calls scrollIntoView() on the active sidebar entry,
// which also scrolls the window and undoes the anchor jump. It skips that when
// it has a saved sidebar position, so give it one when the URL has a fragment.
const ANCHOR_GUARD =
  `<script>if(location.hash&&sessionStorage.getItem("explorerScrollTop")===null)` +
  `sessionStorage.setItem("explorerScrollTop","0")</script>`

export function addAnchorGuard(html) {
  return html.replace(/<head[^>]*>/, (head) => head + ANCHOR_GUARD)
}
