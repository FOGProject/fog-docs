# FOG versions in these docs

This site describes FOG 1.6 and later. Each topic has one page. The page says which
release a newer feature needs.

FOG 1.5 has its own frozen copy of the site, on the `1.5` branch. Read the Docs
publishes it at <https://docs.fogproject.org/en/1.5/>, and the version menu lists it.
Do not add 1.5 content to `master`, and do not change the `1.5` branch.

## Rules

- **Never fork a page for a FOG version.** Do not make a `docs/<version>/` copy of a
  page. A folder such as `docs/1.9/` holds only `index.md`, the list of what changed.
- **A newer feature gets a callout** under its heading, or at the top of a page that is
  all new: `>[!info] Applies to FOG 1.9 and later`. Keep a trailing qualifier, for
  example `, with FOS Latest`.
- **When an older feature changes, keep its callout.** Say what changed, and name the
  version, in the text under it.
- **List the page on the page of that release**, for example `docs/1.9/index.md`. A
  behavior change gets its release-note line there too. The tag is `1_9-changes`.
- **A topic with its own version is named by that version.** The REST API pages are
  `kb/integrations/api-v1` and `api-v2`, not a FOG version.
- **To link to a 1.5 page**, use its full address:
  `[Host Management (1.5)](https://docs.fogproject.org/en/1.5/management/web/hosts/)`.

## Which version a feature needs

Settle it with the code, not with a guess:

1. Find the fogproject pull request that added the feature.
2. Run `git -C <fogproject> merge-base --is-ancestor <merge commit> origin/dev-branch`.
   `dev-branch` holds every change of the current release line.
3. Exit 0 means that the current release has it. Exit 1 means that only the newest
   `working-*` branch has it, so it needs the next release.

For an older release, use its tag in place of `origin/dev-branch`.

## A new release line

1. Add `docs/<version>/index.md`, with the tag `<major>_<minor>-changes`.
2. Add its row to `docs/whats-new.md`. Set the date there when the release is out.
3. Add the version to the `What's new` pill (`sections`), to the Explorer `filterFn` and
   `topOrder` in `quartz/quartz.config.yaml`, and to `VERSION_TREES` and `TOP_ORDER` in
   `quartz/local-plugins/prev-next-nav/dist/components/index.js`.
4. Run `node scripts/check-nav.mjs`. It fails when a place is missing.

There is no pill for each release.

## The two nav-order tables

Reading order is encoded twice, and the copies must agree: the Explorer `sortFn`
(`topOrder` and `explicitOrder`) in `quartz/quartz.config.yaml`, and `TOP_ORDER` and
`EXPLICIT_ORDER` in `prev-next-nav`. The `sortFn` is a string inside YAML that runs in
the browser, so the two cannot share a module. When you add or remove a page in a folder
that has an explicit order, edit both.

## Old addresses

Released FOG servers link to addresses such as `/en/latest/1.6/kb/integrations/api-problems`.
Never remove these redirects:

- `/1.6/...`: each page that moved has its old path in its `aliases`.
- `/1.5/...`, and permalinks such as `/hosts-1.5`: `quartz/scripts/moved-to-1.5.json`
  lists them, and the Read the Docs build writes a redirect to the 1.5 site for each.

## Checks

```bash
cd quartz && npm run docs:build          # broken wikilinks, duplicate context_ids
node scripts/check-anchors.mjs           # broken #fragments (needs the build)
node scripts/check-nav.mjs               # the navigation and the release pages
node scripts/show-nav.mjs installation/server management/web   # the sidebar order
```

The build does not warn about a wikilink that is broken over two lines, or about a pipe
that is not escaped in a table. Look for them by hand. Only hits in code blocks are
correct:

```bash
grep -ro '\[\[' quartz/public --include=*.html | sort | uniq -c
```
