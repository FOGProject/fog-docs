---
title: Imported Host or Group Is Not Visible to a Site-Limited User
aliases:
    - Imported Host or Group Is Not Visible to a Site-Limited User
description: A site-limited user imported a group, or a host with no site, and the item is not in their lists; Pull group skips the group membership
context_id: import-hidden-from-site-limited-user
tags:
    - sites
    - import
    - troubleshooting
    - 1_7-changes
---

# Imported Host or Group Is Not Visible to a Site-Limited User

>[!info] FOG 1.6
>This page describes FOG 1.6 and 1.7.

## Symptom

A user who is limited to sites imports groups, or imports hosts whose rows
name no site. The import succeeds, but the new items are not in that user's
host or group list.

On `dev-branch` before the fix, **Pull group** by such a user created the
group and the hosts, but the hosts did not join the group. The result
message showed:

```
Skipped unknown groups: <group name>
```

## Cause

A user who is limited to sites sees only the items in their sites. The group
import did not set a site on a group. The host import set a site only when
the row named one. So the new item was in no site, and its creator could not
see it.

**Pull group** imports the group first, then the hosts. The host import could
not find the hidden group, so it skipped the membership.

## Fixed in

FOG 1.7.2, through fogproject#2867. It is on `dev-branch` now.

The import now gives the item a site. A row that names no site, or a site
this server does not have, goes to the user's own site, and the row warns
with the site name. A user with more than one site must name a site in each
row; otherwise the import is refused and imports nothing. A user with full
access, or a user in the catch-all site, is not changed.

## Workaround

On FOG 1.7.1 and earlier:

1. Ask a user with full access to open each imported item.
2. On its **Site** tab, choose the site, then save.

For a new import, name the site in each row: `site:<name>` in the
associations column. A group import on 1.7.1 cannot carry a site, so a user
with full access sets the group's site after the import.
