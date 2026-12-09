---
title: Deleting a Group With "and hosts" Needs Host Delete Permission
aliases:
    - Deleting a Group With "and hosts" Needs Host Delete Permission
    - You do not have permission to delete hosts. Nothing was deleted.
description: A group delete with "and hosts" checked is refused when the role may delete groups but not hosts
context_id: group-delete-and-hosts-needs-host-delete
tags:
    - 1_6-changes
    - troubleshooting
    - groups
    - hosts
    - roles
    - web-ui
---

# Deleting a Group With "and hosts" Needs Host Delete Permission

>[!info] Applies to FOG 1.6

## Symptom

You delete one or more groups with "and hosts" checked. FOG refuses the delete
with this message:

```
You do not have permission to delete hosts. Nothing was deleted.
```

The groups and their member hosts all stay.

## Cause

"and hosts" deletes hosts, so it now needs the `host.delete` permission as well
as `group.delete`.

Before this change, a role with `group.delete` alone could delete hosts this
way. FOG now refuses the whole request, so it never deletes only part of it.

## Fixed in

On `dev-branch` now
([fogproject#2550](https://github.com/FOGProject/fogproject/issues/2550)),
and in stable with the next release. The refusal applies to the delete button
on a group's page and to **Delete selected** on the group list.

## Workaround

Do one of these:

- Give the role `host.delete`. Then the delete with "and hosts" works.
- Delete the groups without "and hosts". The member hosts stay.
