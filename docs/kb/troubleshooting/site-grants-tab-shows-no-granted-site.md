---
title: Site Grants Tab Shows No Granted Site as Ticked
aliases:
    - Site Grants Tab Shows No Granted Site as Ticked
    - Role Site Grants tab shows no site ticked
    - User group Site Grants tab shows no site ticked
description: The Site Grants tab of a role or user group shows no granted site as ticked, although the grant works
context_id: site-grants-tab-shows-no-granted-site
tags:
    - 1_6-changes
    - troubleshooting
    - sites
    - roles
    - user-groups
    - web-ui
---

# Site Grants Tab Shows No Granted Site as Ticked

>[!info] Applies to FOG 1.6

## Symptom

You open the **Site Grants** tab of a role or of a user group. No site shows
as ticked. You know the role or user group has a grant, and the grant works.

You cannot remove the grant from this tab, because the tab does not show it.

## Cause

This is a display fault only. The tab did not mark the sites that the role or
user group is granted.

The grant itself is correct. FOG does not change which sites a role or user
group grants. FOG does not change any permission decision.

## Fixed in

On `dev-branch` now
([fogproject#2556](https://github.com/FOGProject/fogproject/issues/2556)),
and in stable with the next release. A granted site now shows as ticked on the
**Site Grants** tab of a role and of a user group.

## Workaround

Check the grant from the site's side:

- Open the site.
- Open the **Roles** tab or the **User Groups** tab of the site.
- Find the role or user group in the list.
