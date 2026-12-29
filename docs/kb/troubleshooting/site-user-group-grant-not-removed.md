---
title: Site Granted To User Groups — Remove Selected Shows No Dialog
aliases:
    - Site Granted To User Groups Remove Selected
description: Remove selected on the "Site Granted To User Groups" tab dims the page but shows no dialog, so the user group keeps the site. Fixed on dev-branch
context_id: site-user-group-grant-not-removed
tags:
    - troubleshooting
    - sites
    - user-groups
    - kb
---

# Site Granted To User Groups — Remove Selected Shows No Dialog

## Symptom

On the page of a site, you open the tab for the user groups that the site is granted to.
You select a user group and click **Remove selected**. The page goes dim, but no dialog
shows. The user group keeps its access to the site.

## Cause

This tab and the tab for the user groups in the site used the same dialog. The browser opened
it in the other tab, which is hidden.

## Fix

Fixed on `dev-branch` and in FOG 1.9.

Until you update, press Esc or reload the page, and clear the check box in the
**Associated** column of that user group. The change is stored at once, without a dialog.

If you used **Remove selected** on this tab before, open the tab and check that the user group
is not ticked any more.
