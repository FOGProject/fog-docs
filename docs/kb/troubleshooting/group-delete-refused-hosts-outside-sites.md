---
title: Deleting a Group Is Refused When It Has Hosts Outside Your Sites
aliases:
    - Deleting a Group Is Refused When It Has Hosts Outside Your Sites
    - This group has hosts outside your sites. Deleting it removes its grants from every member, so you cannot delete this group. Ask an administrator.
description: A site-limited admin cannot delete a group that holds a host from another site
context_id: group-delete-refused-hosts-outside-sites
tags:
    - 1_6-changes
    - troubleshooting
    - groups
    - sites
    - web-ui
---

# Deleting a Group Is Refused When It Has Hosts Outside Your Sites

>[!info] Applies to FOG 1.6

## Symptom

You are a site-limited admin. You delete a group, and FOG refuses with this
message:

```
This group has hosts outside your sites. Deleting it removes its grants from every member, so you cannot delete this group. Ask an administrator.
```

The group stays. With "and hosts" checked, no host is deleted either.

## Cause

The group holds at least one host from a site you cannot manage. A group
grants its software, snapins, printers, modules and bundles to every member.
Deleting the group removes those grants from the other site's hosts too.

FOG already refuses to add a grant to such a group. It now refuses the delete
for the same reason.

## Fixed in

FOG 1.7.0
([fogproject#2713](https://github.com/FOGProject/fogproject/issues/2713))
adds this refusal. It applies to the delete button on a group's page,
**Delete selected** on the group list, and the REST API.

## Workaround

Do one of these:

- Ask an administrator with access to all the group's sites to delete it.
- Ask an administrator to remove the other site's hosts from the group. Then
  delete the group.
