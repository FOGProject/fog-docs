---
title: A Role Could Open a Page It Had No Permission For
aliases:
    - A role could open a page it had no permission for
    - Page opens with the wrong permission when the action is unknown
    - Narrow permission opens another page's main view
description: Why a signed-in user with one narrow permission could open the main view of a page their role does not allow, the fixed-in version, and the workaround
context_id: page-default-view-skips-page-permission
tags:
    - troubleshooting
    - kb
    - web-ui
    - permissions
    - security
---

# A Role Could Open a Page It Had No Permission For

>[!info] Fixed in FOG 1.8.1 (FOGProject/fogproject#3037)
>The fix is in FOG 1.8.1 and later.
>Every release from 1.6.0 through 1.8.0 has the problem. See security
>advisory [GHSA-f2j6-xwwq-pggw](https://github.com/FOGProject/fogproject/security/advisories/GHSA-f2j6-xwwq-pggw).

## Symptom

A signed-in user whose role does not allow a page could still open that page's
main view. They used a URL whose action (`sub=`) was not one of the page's own
actions, but was an action the role did hold on some other page.

For example, a role that held only the Boot PIN permission (`task.task`) opened
`?node=network&sub=bootpinlist` and was shown the Network overview, which needs
`settings.view`.

## Cause

When the action in a URL is not a method of the page, FOG shows the page's main
view. The permission check used the action named in the URL, not the page. A
few actions carry the same permission on every page so that pages can share
them (for example the kernel and init fetch actions, the API token and webhook
actions, and the Boot PIN actions). A role that held one of those passed the
check on any page and was shown that page's main view.

Data the page then loads over AJAX is checked again on its own request, so it
stayed refused. Content the main view drew on the server did not.

The same path reaches a page's POST handler. The one page that saves from its
main view is Client Settings; that specific gap has its own entry,
[[client-settings-save-needs-edit|A role that can only view Client Settings could save them]].

## What happens now

When FOG falls back to a page's main view, it first requires the page's own
permission, then the action's permission as before. A request that reaches a
real action is unchanged. A refused request writes no "allowed" audit row.

## Workaround for older versions

Update the server to 1.8.1 or later. Until then, do not grant `task.task`,
`bootpin.reveal`, `settings.edit`, the `apitoken.*` actions or the `webhook.*`
actions to a role that should not see every management page.
