---
title: Deleting Several Groups With "and hosts" Leaves Their Hosts
aliases:
    - Deleting Several Groups With "and hosts" Leaves Their Hosts
    - Deleting several groups with 'and hosts' checked deletes the groups but leaves their hosts
description: Delete selected on the group list ignores the "and hosts" box, so the groups go and their member hosts stay
context_id: group-multi-delete-keeps-hosts
tags:
    - 1_6-changes
    - troubleshooting
    - groups
    - hosts
    - web-ui
---

# Deleting Several Groups With "and hosts" Leaves Their Hosts

>[!info] Applies to FOG 1.6

## Symptom

On the group list, you select several groups and click **Delete selected**.
You check "and hosts" in the confirmation. FOG deletes the groups, but their
member hosts stay in the host list.

## Cause

The multi-delete code reads the "and hosts" box but never acts on it. Only the
delete button on a single group's own page used it.

## Fixed in

On `dev-branch` now
([fogproject#2548](https://github.com/FOGProject/fogproject/issues/2548)),
and in stable with the next release. After the update, **Delete selected** with
"and hosts" checked also deletes the member hosts you can reach.

## Workaround for older versions

Update the server to `dev-branch`. Until then, delete each group on its own
page with "and hosts" checked.
