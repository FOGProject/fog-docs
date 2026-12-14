---
title: The Catch-All Site Box Does Not Stay Ticked
aliases:
    - Catch-All Site checkbox will not save
    - Saving the catch-all site removes the catch-all flag
    - Users lose access after editing the catch-all site
description: Why ticking Catch-All Site on a site's General tab does not stick, why saving the catch-all site's General tab clears the flag, the fixed-in version, and how to set the flag on an older version
context_id: site-catch-all-box-does-not-stay-ticked
tags:
    - troubleshooting
    - sites
    - web-ui
---

# The Catch-All Site Box Does Not Stay Ticked

>[!info] Fixed on `dev-branch` (FOGProject/fogproject#2748)
>The fix is on `dev-branch` now, and in stable with the next release.
>FOG 1.7.1 and earlier 1.6 and 1.7 releases have the problem.

## Symptom

You see one or both of these:

- You tick **Catch-All Site** on a site's General tab and click **Update**. After a reload, the box is not ticked, and the site is not the catch-all.
- You save the General tab of the current catch-all site, for example to rename it. After that, no site is the catch-all. Users who were in scope for everything through that site now see only what their other sites give them. A user with a role and no other site sees nothing.

## Cause

The page sent the ticked box with an empty value. The server read an empty value as "not ticked". So a tick never set the flag, and a save with the box still ticked cleared it.

The catch-all flag also moved before the rest of the save ran. A save that was then refused or failed could still move the flag.

## What happens now

A ticked box sets the flag, and an unticked box clears it. The flag changes only after the rest of the save succeeds.

## Who can change the catch-all site

Only a user with full access can tick or untick the **Catch-All Site** box, or delete the catch-all site. Full access means a role with **Administrator (full access)** ticked. Anyone else gets a 403, nothing is saved or deleted, and FOG writes a denied `site.catchall` entry to the audit log. A save that leaves the box as it was still works for a user with `site.edit`.

FOG 1.6.0 through 1.7.1 have the box problem above and do not have this check. Any user with `site.edit` could change the flag, and any user with `site.delete` could delete the catch-all site. Both are fixed on `dev-branch` now, and in stable with FOG 1.7.2.

## Update to `dev-branch`

Updating a FOG server to `dev-branch` is a supported update path. The update does not restore a flag that an earlier save cleared. After the update, check that the site you want is still the catch-all. If it is not, tick **Catch-All Site** on that site and click **Update**.

## Workaround for older versions

Do not save the General tab of the catch-all site. To make a site the catch-all, set the flag in the database. Replace `<id>` with the site's ID, shown in its page address as `id=`:

```sql
UPDATE `sites` SET `siteCatchAll` = NULL WHERE `siteCatchAll` IS NOT NULL;
UPDATE `sites` SET `siteCatchAll` = 1 WHERE `siteID` = <id>;
```

Only one site can hold the flag. The first statement clears the old one, and the second sets the new one.

See [[site-scoping|Site scoping]] for what the catch-all site does.
