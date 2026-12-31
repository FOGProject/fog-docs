---
title: Site Tab Save Removes Every Site
aliases:
    - Site Tab Save Removes Every Site
    - 1.6/kb/troubleshooting/site-tab-removes-site
description: A Site tab save that answers "The selected site no longer exists" left the host, user or group in no site
context_id: site-tab-removes-site
tags:
    - sites
    - troubleshooting
    - 1_6-changes
---

# Site Tab Save Removes Every Site

>[!info] FOG 1.6
>This page describes FOG 1.6 and 1.7.

## Symptom

You save the **Site** tab on a host, user, group or user group. The page
shows this error:

```
The selected site no longer exists
```

After that, the object belongs to no site. A user who belonged to that site
can no longer see the object, and a site-scoped user loses access.

## Cause

The Site tab removed the object from all of its sites first. Then it checked
the site you chose. When that site had been deleted (for example, in another
browser tab), the check failed after the removal. The removal stayed.

## Fixed in

FOG 1.7.2, through fogproject#2791.

The Site tab now checks the chosen site before it changes anything. The
removal and the new membership save together, or not at all. A refused save
leaves the object in the sites it was in before.

## Workaround

On FOG 1.7.1 and earlier:

1. Reload the page, so the site list shows only sites that exist.
2. Open the Site tab of the object again.
3. Choose its site, then save.

A user without full access can only choose a site they belong to. If the
object needs a site that user cannot choose, ask a user with full access to
set it.
